import torch
import torch.nn as nn
import torch.nn.functional as F


class PointCloudEncoder(nn.Module):
    def __init__(self, input_dim=3, hidden_dim=256, output_dim=512):
        super().__init__()
        self.conv1 = nn.Conv1d(input_dim, hidden_dim, 1)
        self.conv2 = nn.Conv1d(hidden_dim, hidden_dim, 1)
        self.conv3 = nn.Conv1d(hidden_dim, output_dim, 1)
        self.bn1 = nn.BatchNorm1d(hidden_dim)
        self.bn2 = nn.BatchNorm1d(hidden_dim)

    def forward(self, x):
        batch, seq_len, num_points, _ = x.shape
        x = x.view(batch * seq_len, num_points, -1)  # [batch*seq_len, num_points, 3]
        x = x.transpose(1, 2)  # [batch*seq_len, 3, num_points]
        x = F.relu(self.bn1(self.conv1(x)))
        x = F.relu(self.bn2(self.conv2(x)))
        x = self.conv3(x)  # [batch*seq_len, output_dim, num_points]

        x = torch.mean(x, dim=2)  # [batch*seq_len, output_dim]
        x = x.view(batch, seq_len, -1)  # [batch, seq_len, output_dim]
        return x


class PointCloudDecoder(nn.Module):
    def __init__(self, input_dim=512, hidden_dim=256, output_dim=3, num_points=1024):
        super().__init__()
        self.num_points = num_points
        self.fc1 = nn.Linear(input_dim, hidden_dim)
        self.fc2 = nn.Linear(hidden_dim, hidden_dim)
        self.fc3 = nn.Linear(hidden_dim, num_points * output_dim)
        self.bn1 = nn.BatchNorm1d(hidden_dim)
        self.bn2 = nn.BatchNorm1d(hidden_dim)

    def forward(self, x):
        batch, seq_len, _ = x.shape
        x = x.view(batch * seq_len, -1)  # [batch*seq_len, input_dim]

        x = F.relu(self.bn1(self.fc1(x)))
        x = F.relu(self.bn2(self.fc2(x)))
        x = self.fc3(x)  # [batch*seq_len, num_points*3]

        x = x.view(batch * seq_len, self.num_points, 5)  # [batch*seq_len, num_points, 3]
        x = x.view(batch, seq_len, self.num_points, 5)  # [batch, seq_len, num_points, 3]
        return x


class TransformerFusion(nn.Module):
    def __init__(self, d_model=512, nhead=8, num_layers=4, dim_feedforward=1024):
        super().__init__()
        decoder_layer = nn.TransformerDecoderLayer(
            d_model=d_model,
            nhead=nhead,
            dim_feedforward=dim_feedforward,
            batch_first=True
        )
        self.transformer_decoder = nn.TransformerDecoder(decoder_layer, num_layers=num_layers)

    def forward(self, memory, target):

        output = self.transformer_decoder(
            tgt=target,
            memory=memory,
        )
        return output


class PointCloudTransformer(nn.Module):
    def __init__(self, config):
        super().__init__()
        self.encoder = PointCloudEncoder(
            input_dim=config['input_dim'],
            hidden_dim=config['encoder_hidden_dim'],
            output_dim=config['d_model']
        )
        self.fusion = TransformerFusion(
            d_model=config['d_model'],
            nhead=config['nhead'],
            num_layers=config['num_layers'],
            dim_feedforward=config['dim_feedforward']
        )
        self.decoder = PointCloudDecoder(
            input_dim=config['d_model'],
            hidden_dim=config['decoder_hidden_dim'],
            output_dim=config['output_dim'],
            num_points=config['num_points']
        )

    def forward(self, xyt_memory, xyt_target):

        encoded_memory = self.encoder(xyt_memory)  # [2, 20, 512]

        fused_features = self.fusion(encoded_memory, xyt_target)  # [2, 20, 512]

        output_pointcloud = self.decoder(fused_features)  # [2, 20, 1024, 3]

        return output_pointcloud
