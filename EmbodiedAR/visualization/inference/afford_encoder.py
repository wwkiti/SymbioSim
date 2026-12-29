import torch
import torch.nn as nn


class PointNetGlobal(nn.Module):
    def __init__(self):
        super().__init__()
        self.point_mlp = nn.Sequential(
            nn.Linear(2, 64),
            nn.ReLU(),
            nn.Linear(64, 128),
            nn.ReLU()
        )
        self.global_mlp = nn.Sequential(
            nn.Linear(128, 256),
            nn.ReLU(),
            nn.Linear(256, 512)
        )

    def forward(self, x):
        b, t, n, d = x.shape

        x = x.view(-1, d)  # 合并所有点和批次 [64*20*1024, 2]
        x = self.point_mlp(x)  # [64*20*1024, 128]
        x = x.view(b, t, n, -1)  # 恢复形状 [64, 20, 1024, 128]

        x = torch.max(x, dim=2)[0]  # 取1024个点中的最大值

        x = self.global_mlp(x)  # [64, 20, 512]

        return x
