import torch
from torch import nn

from einops import rearrange, repeat

from .afford_unet_parts import TcnDecoder, TcnEncoder
from .afford_person_transformer import PersonTransformer

from .xyt_affordance import PointCloudTransformer


class MultiUNet(nn.Module):
    def __init__(self, cfg):
        super().__init__()

        max_seq_len = 256

        is_causal = getattr(cfg.unet, "causal", True)

        d_objects = cfg.unet.scene_transformer.d_model
        affordance_config = {
            'input_dim': 3,          # 点云输入维度 (x,y,t)
            'output_dim': 5,         # 点云输出维度
            'encoder_hidden_dim': 256,
            'decoder_hidden_dim': 256,
            'd_model': 512,          # Transformer特征维度
            'nhead': 8,              # Transformer头数
            'num_layers': 6,         # Transformer层数
            'dim_feedforward': 1024, # Transformer前馈网络维度
            'num_points': 1024       # 输出点云点数
        }
        self.xyt_net = PointCloudTransformer(affordance_config)
        self.primary_enc = TcnEncoder(
            time_embed_dim=cfg.unet.time_embed_dim,
            d_objects=d_objects,
            is_causal=is_causal,
            **cfg.unet.primary_tcn
        )

        self.primary_dec = TcnDecoder(
            time_embed_dim=cfg.unet.time_embed_dim,
            d_objects=d_objects,
            is_causal=is_causal,
            **cfg.unet.primary_tcn
        )

        self.others_enc = TcnEncoder(
            time_embed_dim=cfg.unet.time_embed_dim,
            is_causal=is_causal,
            d_objects=d_objects,
            **cfg.unet.others_tcn
        )

        bottleneck_channels_primary = cfg.unet.primary_tcn.channels[-1]
        bottleneck_channels_others = cfg.unet.others_tcn.channels[-1]

        self.person_transformer = PersonTransformer(
            dict(**cfg.unet.person_transformer),
            bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )

        self.upsample = nn.Upsample(scale_factor=2.0, mode="linear")  # 32 -> 64

    def forward(self, primary, others, others_exists, encoder_hidden_states=None,time_mask=None,others_verts=None):

        others_exists_somewhere = torch.any(others_exists, dim=0)  # p

        others = others[:, others_exists_somewhere]
        others_verts = others_verts[:, others_exists_somewhere]

        others_exists = others_exists[:, others_exists_somewhere]

        if(time_mask is not None):
            primary*=time_mask
            others*=time_mask.unsqueeze(1)

        n_batch, n_others, n_frames, n_dim = others.shape

        primary = rearrange(primary, "b t d -> b d t")
        h_primary, skips = self.primary_enc(primary, encoder_hidden_states)

        if n_others > 0:
            h_others = rearrange(others, "b p t d -> (b p) d t")
            if(encoder_hidden_states is not None):
                h_others, _ = self.others_enc(
                    h_others,
                    repeat(encoder_hidden_states,"b l e -> (b p) l e", p=n_others)
                )
            else:
                h_others, _ = self.others_enc(
                    h_others,
                    None
                )
            h_others = rearrange(h_others, "(b p) c t -> b p c t", p=n_others)

        else:
            h_others = None

        h_primary = self.person_transformer(
            h_primary, h_others, others_exists
        )  # (b c t)
        xyt_memory = h_primary.permute(0, 2, 1)
        xyt_target = others_verts.squeeze(1)
        xyt_target = xyt_target.reshape(xyt_target.shape[0], xyt_target.shape[1], 1024, 3)

        out = self.xyt_net(xyt_target, xyt_memory)# RuntimeError: torch.Size([2, 20, 1024, 3])
        out = out.reshape(out.shape[0], out.shape[1], -1)

        return out
