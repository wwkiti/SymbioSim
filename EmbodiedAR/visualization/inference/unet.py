import torch
from torch import nn

from einops import rearrange, repeat

from .unet_parts import TcnDecoder, TcnEncoder
from .person_transformer import PersonTransformer


class MultiUNet(nn.Module):
    def __init__(self, cfg):
        super().__init__()

        max_seq_len = 256

        is_causal = getattr(cfg.unet, "causal", True)

        d_objects = cfg.unet.scene_transformer.d_model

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

        xyt_multi_hr_branch_param = dict(**cfg.unet.person_transformer)
        xyt_multi_hr_branch_param['num_encoder_layers']=1
        xyt_multi_hr_branch_param['num_decoder_layers']=1
        self.person_transformer = PersonTransformer(
            dict(**cfg.unet.person_transformer),
            bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )

        self.person_transformer_encoder_128 = PersonTransformer(
            xyt_multi_hr_branch_param,
            128,#bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )
        self.person_transformer_encoder_256 = PersonTransformer(
            xyt_multi_hr_branch_param,
            256,#bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )
        self.person_transformer_encoder_512 = PersonTransformer(
            xyt_multi_hr_branch_param,
            512,#bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )

        self.person_transformer_decoder_128 = PersonTransformer(
            xyt_multi_hr_branch_param,
            128,#bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )
        self.person_transformer_decoder_256 = PersonTransformer(
            xyt_multi_hr_branch_param,
            256,#bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )
        self.person_transformer_decoder_512 = PersonTransformer(
            xyt_multi_hr_branch_param,
            512,#bottleneck_channels_primary,
            bottleneck_channels_others,
            max_seq_len,
            is_causal=is_causal,
            remove_others=getattr(cfg.unet, "remove_others", False),
        )

        self.upsample = nn.Upsample(scale_factor=2.0, mode="linear")  # 32 -> 64

    def forward(self, primary, others, others_exists, encoder_hidden_states=None,time_mask=None,human2robothand_affordance_pred_feature=None):
        others_exists_somewhere = torch.any(others_exists, dim=0)  # p
        others = others[:, others_exists_somewhere]
        others_exists = others_exists[:, others_exists_somewhere]

        if(time_mask is not None):
            primary*=time_mask
            others*=time_mask.unsqueeze(1)
        n_dim = others.shape[-1]

        n_others=1
        if n_others > 0:
            h_others = rearrange(others, "b p t d -> (b p) d t")
            if(encoder_hidden_states is not None):
                old_h_others, xyt_down_skip, xyt_concatenated = self.others_enc(
                    h_others,
                    repeat(encoder_hidden_states,"b l e -> (b p) l e", p=n_others),
                    is_other_encoder=True,
                )
                h_others = xyt_concatenated
            else:
                old_h_others, xyt_down_skip, xyt_concatenated = self.others_enc(
                    h_others,
                    None,
                    is_other_encoder=True,
                )
                h_others = xyt_concatenated
            h_others = rearrange(h_others, "(b p) c t -> b p c t", p=n_others)

        else:
            h_others = None

        primary = rearrange(primary, "b t d -> b d t")
        human2robothand_affordance_pred_feature = rearrange(human2robothand_affordance_pred_feature, "b t d -> b d t")
        h_primary, skips = self.primary_enc(primary, encoder_hidden_states,[self.person_transformer_encoder_128,self.person_transformer_encoder_256,self.person_transformer_encoder_512],[h_others, others_exists],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)
        h_primary = self.person_transformer(
            h_primary, h_others, others_exists,human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature,is_middle_block=True
        )  # (b c t)

        h_primary = self.primary_dec(h_primary, skips, encoder_hidden_states,[self.person_transformer_decoder_128,self.person_transformer_decoder_256,self.person_transformer_decoder_512],[h_others, others_exists],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)  # (bp jd t)

        out = rearrange(
            h_primary,
            "b d t -> b t d",
            d=n_dim,
        )

        return out
