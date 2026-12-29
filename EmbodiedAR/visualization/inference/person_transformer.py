import torch
from torch import Tensor, nn
from einops import rearrange, repeat
from .positional_encoding import PositionalEncoding


class TransformerFusion(nn.Module):
    def __init__(self, d_model=256, nhead=8, num_layers=2, dropout=0.1):
        super(TransformerFusion, self).__init__()

        decoder_layer = nn.TransformerDecoderLayer(
            d_model=d_model,
            nhead=nhead,
            dropout=dropout,
            batch_first=False  # PyTorch默认是sequence_first
        )

        self.decoder = nn.TransformerDecoder(decoder_layer, num_layers=num_layers)

        self.d_model = d_model
        self.nhead = nhead

    def generate_square_subsequent_mask(self, sz):
        mask = (torch.triu(torch.ones(sz, sz)) == 1).transpose(0, 1)
        mask = mask.float().masked_fill(mask == 0, float('-inf')).masked_fill(mask == 1, float(0.0))
        return mask

    def forward(self, target, memory, need_mask=True):
        batch_size, seq_len = target.size(0), target.size(1)

        target = target.transpose(0, 1)
        memory = memory.transpose(0, 1)

        tgt_mask = None
        if need_mask:
            tgt_mask = self.generate_square_subsequent_mask(seq_len).to(target.device)

        output = self.decoder(
            tgt=target,
            memory=memory,
            tgt_mask=tgt_mask
        )

        output = output.transpose(0, 1)

        return output


class PersonTransformer(nn.Module):
    def __init__(
        self,
        transformer_cfg,
        n_channels_primary,
        n_channels_others,
        max_seq_len,
        is_causal,
        remove_others=False,
    ) -> None:
        super().__init__()

        self.is_causal = is_causal
        self.remove_others = remove_others
        self.d_model = transformer_cfg["d_model"]

        self.map_primary = nn.Linear(n_channels_primary, self.d_model)
        self.map_affordance = nn.Linear(512, self.d_model)
        self.map_others = nn.Linear(768, self.d_model)
        self.inv_map_channels = nn.Linear(self.d_model, n_channels_primary)

        self.dropout = nn.Dropout(transformer_cfg["dropout"])

        self.transformer = nn.Transformer(batch_first=True, **transformer_cfg)

        self.positional_encoding = PositionalEncoding(self.d_model, max_seq_len)

        self.TransformerFusion=TransformerFusion()

    def forward_encoder(self, others, others_present):

        if others is None:
            memory_key_mask = None
            memory_mask = None
            memory = torch.zeros(
                (others_present.shape[0], 1, self.d_model),
                device=others_present.device,
                dtype=torch.float32,
            )
            return memory, memory_mask, memory_key_mask

        n_frames = others.shape[-1]
        n_persons_other = others.shape[1]

        assert n_persons_other > 0, "Cannot deal with no persons"

        others = rearrange(others, "b p c t -> b (p t) c")
        others = self.map_others(others)
        others = self.dropout(others)  # (b pt c)

        neg_eye = torch.logical_not(
            torch.eye(n_frames, device=others.device, dtype=torch.bool)
        )

        any_others_present = rearrange(torch.any(others_present, dim=-1), "b -> b 1")

        src_mask = repeat(
            neg_eye, "t1 t2 -> (p1 t1) (p2 t2)", p1=n_persons_other, p2=n_persons_other
        )

        src_key_padding_mask = repeat(
            torch.logical_not(others_present), "b p -> b (p t)", t=n_frames
        )

        src_key_padding_mask = torch.where(
            any_others_present, src_key_padding_mask, False
        )

        memory = self.transformer.encoder(
            others, mask=src_mask, src_key_padding_mask=src_key_padding_mask
        )  # b pt c

        memory = torch.where(rearrange(any_others_present, "b 1 -> b 1 1"), memory, 0.0)

        memory_mask = repeat(neg_eye, "t1 t2 -> t1 (p2 t2)", p2=n_persons_other)

        memory_key_mask = src_key_padding_mask[
            :, : memory.shape[1]
        ]  # Transformer sequeezes memory

        return memory, memory_mask, memory_key_mask

    def forward(self, primary: Tensor, others, others_present,human2robothand_affordance_pred_feature,is_middle_block=False):
        n_frames = primary.shape[-1]

        primary = rearrange(primary, "b c t -> b t c")
        primary = self.map_primary(primary)
        primary = self.positional_encoding(primary)
        primary = self.dropout(primary)  # (b t d)

        if is_middle_block==True:
            human2robothand_affordance_pred_feature = rearrange(human2robothand_affordance_pred_feature, "b c t -> b t c")
            human2robothand_affordance_pred_feature = self.map_affordance(human2robothand_affordance_pred_feature)
            human2robothand_affordance_pred_feature = self.positional_encoding(human2robothand_affordance_pred_feature)
            human2robothand_affordance_pred_feature = self.dropout(human2robothand_affordance_pred_feature)  # (b t d)

        if self.remove_others:
            memory = primary.new_zeros(others.shape[0], 1, self.d_model)
            memory_key_mask = memory_mask = None
        else:# here
            memory, memory_mask, memory_key_mask = self.forward_encoder(
                others, others_present
            )

        if self.is_causal:# here

            tgt_mask = nn.Transformer.generate_square_subsequent_mask(
                n_frames, device=primary.device
            )

        else:
            tgt_mask = None

        out = self.transformer.decoder(
            primary,
            memory,
            tgt_mask=tgt_mask,
            memory_mask=memory_mask,
            tgt_key_padding_mask=None,
            memory_key_padding_mask=memory_key_mask,
        )
        if is_middle_block==True:
            out = self.TransformerFusion(out, human2robothand_affordance_pred_feature)

        out = self.inv_map_channels(out)

        out = rearrange(out, "b t c -> b c t")

        return out
