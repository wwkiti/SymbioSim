from torch import nn
import torch.nn.functional as F
from .pos_encoding import PositionalEncoding


class IK_onlyKP(nn.Module):
    def __init__(self,in_c=3,num=24):
        super().__init__()

        self.in_fc_pc = nn.Linear(in_c, 256)

        cur_dim = 256

        max_freq = 10
        freq_scale = 0.1
        concat = True
        self.pos_enc_t = PositionalEncoding(cur_dim, cur_dim, 'original', max_freq, freq_scale, concat=concat)
        tf_layers = nn.TransformerEncoderLayer(cur_dim, 8, 2*cur_dim, 0.1)
        self.temporal_net = nn.TransformerEncoder(tf_layers, 2)

        self.fc1 = nn.Linear(cur_dim, 256)
        self.dropout = nn.Dropout(p=0.4)
        cur_dim = 256
        self.num=num
        self.fc2 = nn.Linear(cur_dim,6)
        self.gru = nn.GRU(num*6,num*3,bidirectional=True,batch_first=True)

    def forward(self,pc):
        B,T,C = pc.shape
        pc = pc.reshape(B*T,24,-1)
        pc = F.relu(self.in_fc_pc(pc))

        x = pc.reshape(B*T,24,256).transpose(0,1).contiguous() #T,B*22,256
        x = self.pos_enc_t(x)
        x = self.temporal_net(x) # T,B,1024
        fea_out = x.transpose(0,1).contiguous().reshape(B*T,24,256)

        x = F.relu((self.fc1(fea_out)))#BT,24,64
        x = self.fc2(x)#BT,24,32
        x = x.reshape(B,T,-1)#B,T,24*3

        return self.gru(x)[0]
