import torch
from torch import nn
from einops import rearrange
from .conv_block import TemporalBlock
from diffusers.models.attention import BasicTransformerBlock


class TcnEncoder(nn.Module):
    def __init__(
        self,
        channels,
        time_embed_dim,
        kernel_size,
        dropout,
        norm_mode,
        use_residual,
        d_objects,
        group_norm_groups,
        is_causal,
        text_embed_dim=768,
        attn_head=8,
        timestep_mode="none",
        padding_mode="zero",
    ):
        super().__init__()
        use_norm = norm_mode == "group_norm"

        down_cfg = dict(
            n_time_embed=time_embed_dim,
            kernel_size=kernel_size,
            dropout=dropout,
            use_norm=use_norm,
            use_residual=use_residual,
            group_norm_groups=group_norm_groups,
            d_objects=d_objects,  # output dim of transformer
            stride=1,
            is_causal=is_causal,
            timestep_mode=timestep_mode,
            padding_mode=padding_mode,
        )

        self.down = nn.ModuleList()
        self.attn = nn.ModuleList()
        for i in range(1, len(channels)):
            self.down.append(TemporalBlock(channels[i - 1], channels[i], **down_cfg))
            self.attn.append(BasicTransformerBlock(channels[i],
                                                   num_attention_heads=attn_head,
                                                   attention_head_dim=channels[i]//attn_head,
                                                   cross_attention_dim=text_embed_dim, dropout=0.1))

    def forward(self, sample, encoder_hidden_states=None, xyt_hri_branch=None,xyt_others_state=None,is_other_encoder=False,human2robothand_affordance_pred_feature=None):
        down_out = sample
        down_skip = []
        down_out_multi_level = []
        for i in range(len(self.down)):
            down_out, skip = self.down[i](down_out)
            if (encoder_hidden_states is not None):
                down_out = rearrange(down_out,"b h t -> b t h")
                down_out = self.attn[i](down_out,encoder_hidden_states=encoder_hidden_states)
                down_out = rearrange(down_out,"b t h -> b h t")
            if is_other_encoder == False:
                if down_out.shape[1] == 128:
                    down_out = xyt_hri_branch[0](down_out, xyt_others_state[0],xyt_others_state[1],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)
                elif down_out.shape[1] == 256:
                    down_out = xyt_hri_branch[1](down_out, xyt_others_state[0],xyt_others_state[1],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)
                elif down_out.shape[1] == 512:
                    down_out = xyt_hri_branch[2](down_out, xyt_others_state[0],xyt_others_state[1],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)
                else:
                    raise RuntimeError("wrong down_out shape")
            down_out_multi_level.append(down_out)
            down_skip.append(skip)

        xyt_concatenated = torch.cat(down_out_multi_level, dim=1)
        if is_other_encoder == False:
            return down_out, down_skip
        else:
            return down_out, down_skip, xyt_concatenated


class TcnDecoder(nn.Module):
    def __init__(
        self,
        channels,
        time_embed_dim,
        kernel_size,
        dropout,
        norm_mode,
        use_residual,
        d_objects,
        group_norm_groups,
        is_causal,
        attn_head=8,
        text_embed_dim=768,
        timestep_mode="none",
        padding_mode="zero",
    ):
        super().__init__()

        use_norm = norm_mode == "group_norm"

        channels = list(reversed(channels))

        general_cfg = dict(
            n_time_embed=time_embed_dim,
            kernel_size=kernel_size,
            dropout=dropout,
            use_norm=use_norm,
            use_residual=use_residual,
            group_norm_groups=group_norm_groups,
            d_objects=d_objects,  # output dim of transformer
            is_causal=is_causal,
            timestep_mode=timestep_mode,
            padding_mode=padding_mode,
        )

        up_cfg = dict(
            **general_cfg,
            upsample_mode="linear",
            upsample_factor=1.0,
        )

        self.up = nn.ModuleList()
        self.attn = nn.ModuleList()

        for i in range(1, len(channels) - 1):
            self.up.append(
                TemporalBlock(
                    2 * channels[i - 1], channels[i], n_hidden=channels[i - 1], **up_cfg
                )
            )
            self.attn.append(BasicTransformerBlock(channels[i],
                                                   num_attention_heads=attn_head,
                                                   attention_head_dim=channels[i]//attn_head,
                                                   cross_attention_dim=text_embed_dim, dropout=0.1))

        self.out = TemporalBlock(
            2 * channels[-2],
            channels[-1],
            n_hidden=channels[-2],
            last_block=True,
            **general_cfg,
        )  # 256 -> 256

    def forward(self, x, down_skip, encoder_hidden_states=None, xyt_hri_branch=None,xyt_others_state=None,human2robothand_affordance_pred_feature=None):

        up_out = x
        for i in range(len(self.up)):
            up_out = self.up[i](
                torch.cat((down_skip.pop(), up_out), dim=1),
            )[0]
            if(encoder_hidden_states is not None):
                up_out = rearrange(up_out,"b h t -> b t h")
                up_out = self.attn[i](up_out,encoder_hidden_states=encoder_hidden_states)
                up_out = rearrange(up_out,"b t h -> b h t")

            if up_out.shape[1] == 128:
                up_out = xyt_hri_branch[0](up_out, xyt_others_state[0],xyt_others_state[1],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)
            elif up_out.shape[1] == 256:
                up_out = xyt_hri_branch[1](up_out, xyt_others_state[0],xyt_others_state[1],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)
            elif up_out.shape[1] == 512:
                up_out = xyt_hri_branch[2](up_out, xyt_others_state[0],xyt_others_state[1],human2robothand_affordance_pred_feature=human2robothand_affordance_pred_feature)
            else:
                raise RuntimeError("wrong up_out shape")

        up_out = self.out(
            torch.cat((down_skip.pop(), up_out), dim=1),
        )[0]

        return up_out
