function plumeOctaveRef(drawsFile, outFile)
% WebGLEngine/tools/plumeOctaveRef.m -- stage 11a's cross-check (brain/FLY_DAY_DEMO_WIP.md 19.5), driven by tools/plumeOctaveRef.mjs.
%
% MY TRANSCRIPTION of navigation_model_vec.m's 'Crimaldi' case (lines 81 to 146 and 177 to 255 of the file at
% github.com/nagellab/AlvarezSalvado_ElementaryTransformations, HEAD 46795a6), so that Octave's own round, mod,
% max, indexing and pol2cart can be held against the port's (brain/flyPlume.mjs). The loop's lines are the
% original's; three things are changed:
%   * the random draws come from drawsFile (written from the port's streams), in the order the code draws them:
%     each trial's start (x, y, heading), then each sample's turn uniform, sign uniform and normal;
%   * the plume is the gate's synthetic one (synthAt, below; brain/flyPlume.mjs's synthAt), not the HDF5 file;
%   * the outputs are written to outFile: x, y, turn and odor for samples 1 .. triallength, trial by trial.
% None of the authors' files is run. The original is under this licence:
%
%   MIT License
%
%   Copyright (c) 2018 Katherine I Nagel
%
%   Permission is hereby granted, free of charge, to any person obtaining a copy
%   of this software and associated documentation files (the "Software"), to deal
%   in the Software without restriction, including without limitation the rights
%   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
%   copies of the Software, and to permit persons to whom the Software is
%   furnished to do so, subject to the following conditions:
%
%   The above copyright notice and this permission notice shall be included in all
%   copies or substantial portions of the Software.
%
%   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
%   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
%   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
%   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
%   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
%   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
%   SOFTWARE.

fid = fopen(drawsFile, 'r', 'ieee-le');
hdr = fread(fid, 2, 'float64'); ntrials = hdr(1); triallength = hdr(2);
raw = fread(fid, inf, 'float64'); fclose(fid);
per = 3 + 3*triallength;
if numel(raw) ~= ntrials*per
    error('plumeOctaveRef: %d draws, not %d', numel(raw), ntrials*per);
end
raw = reshape(raw, per, ntrials);
ustart = raw(1:3, :);
rest = reshape(raw(4:end, :), 3, triallength, ntrials);
U1 = reshape(rest(1, :, :), triallength, ntrials);
U2 = reshape(rest(2, :, :), triallength, ntrials);
Z = reshape(rest(3, :, :), triallength, ntrials);

% Scaling factors (lines 41 and 42)
tscale = 15/50;
pxscale = 0.74;

% MODEL PARAMETERS (lines 52 to 75), at 50 Hz
beta = 0.01; tau_Aon = 490; tau_Aoff = 504; tau_ON = 36; tau_OFF1 = 31; tau_OFF2 = 242;
scaleON = 1; scaleOFF = 1;
turnbase = 0.12; tsigma = 20; vbase = 6;
tmodON = 0.03; tmodOFF = 0.75;
vmodON = 0.45; vmodOFF = 0.8;
kup = 5; kdown = 0.5;

% the 15 Hz conversion (lines 83 to 95)
tau_Aon = tau_Aon*tscale;
tau_Aoff = tau_Aoff*tscale;
tau_ON = tau_ON*tscale;
tau_OFF1 = tau_OFF1*tscale;
tau_OFF2 = tau_OFF2*tscale;
kup = kup/tscale;
kdown = kdown/tscale;
turnbase = turnbase/tscale;
tmodON = tmodON/tscale;
tmodOFF = tmodOFF/tscale;

% allocate space for results (lines 99 to 123)
x = zeros(triallength,ntrials);
y = zeros(triallength,ntrials);
odor = zeros(triallength,ntrials);
odorON = zeros(triallength,ntrials);
odorOFF = zeros(triallength,ntrials);
downwind=zeros(triallength,ntrials);
upwind=zeros(triallength,ntrials);
Aon = zeros(triallength,ntrials);
Aoff = zeros(triallength,ntrials);
C = zeros(triallength,ntrials);
Coff = zeros(triallength,ntrials);
R = zeros(triallength,ntrials);
Rh = zeros(triallength,ntrials);
Rd = zeros(triallength,ntrials);
ON = zeros(triallength,ntrials);
OFF = zeros(triallength,ntrials);
pturn = zeros(triallength,ntrials);
turn = zeros(triallength,ntrials);
N = zeros(triallength,ntrials);
D = -sin(2*pi*(1:360)/360);

% INITIAL POSITION AND HEADING (lines 136, 137 and 146), from the draws in place of rand
x(1,:) = (ustart(1,:).*16)-8;
y(1,:) = ustart(2,:)*5-30;
heading = 360*ustart(3,:);

plume_xlims=[1 216];
plume_ylims=[1 406];
ws=1;

for i = 1:triallength
    tind = mod(i-1,3600)+1;
    xind = round(10*x(i,:)/pxscale)+108;
    yind = -round(10*y(i,:)/pxscale)+1;
    out_of_plume=union(union(find(xind<plume_xlims(1)),find(xind>plume_xlims(2))),union(find(yind<plume_ylims(1)),find(yind>plume_ylims(2))));
    within=setdiff([1:ntrials],out_of_plume);
    odor(i,out_of_plume)=0;
    for it=within
        odor(i,it)=max(0,synthAt(yind(it), xind(it), tind)); % the synthetic plume in place of h5read
    end

    % Adaptation
    Aon(i+1,:) = Aon(i,:) + (odor(i,:) - Aon(i,:))/tau_Aon;
    Aoff(i+1,:) = Aoff(i,:) + (odor(i,:) - Aoff(i,:))/tau_Aoff;

    % ON Compression
    C(i,:) = odor(i,:)./(odor(i,:)+beta+Aon(i,:));

    % ON response
    ON(i+1,:) = ON(i,:) + (C(i,:) - ON(i,:))/tau_ON;
    odorON(i+1,:) = scaleON * ON(i+1,:);

    % OFF response (model 2, compress first)
    Coff(i+1,:) = odor(i,:)./(odor(i,:) + Aoff(i,:) + beta);
    R(i+1,:) = R(i,:) + (Coff(i,:) - R(i,:))/tau_OFF1;
    Rh(i+1,:) = Rh(i,:) + (Coff(i,:) - Rh(i,:))/tau_OFF2;
    Rd(i+1,:) = max(0,Rh(i,:)-R(i,:));
    odorOFF(i+1,:) = scaleOFF * Rd(i+1,:);

    % Random turning, from the draws in place of rand and randn
    pturn(i,:) = turnbase - tmodON*odorON(i,:) + tmodOFF*odorOFF(i,:);
    turn(i,:) = U1(i,:)<pturn(i,:);
    N(i,:) = turn(i,:).*tsigma.*(round(U2(i,:))*2-1).*Z(i,:).^2;

    % Wind-directed turning
    if (ws>0)
        H = round(mod(heading(i,:),359))+1;
        downwind(i,:) = kdown*D(H);
        upwind(i,:) = -kup*(D(H).*odorON(i,:));
    end

    % Computes final heading and velocity
    heading(i+1,:) = heading(i,:) + N(i,:) + downwind(i,:) + upwind(i,:);
    v(i,:) = max(0, vbase*(1+vmodON*odorON(i,:)-vmodOFF*odorOFF(i,:)));

    % Calculate X and Y positions
    [dx, dy] = pol2cart((heading(i,:)-90)/360*2*pi,v(i,:)/150);
    x(i+1,:) = x(i,:) + dx;
    y(i+1,:) = y(i,:) + dy;
end

fid = fopen(outFile, 'w', 'ieee-le');
fwrite(fid, [ntrials triallength], 'float64');
fwrite(fid, x(1:triallength,:), 'float64');
fwrite(fid, y(1:triallength,:), 'float64');
fwrite(fid, double(turn(1:triallength,:)), 'float64');
fwrite(fid, odor(1:triallength,:), 'float64');
fclose(fid);
end

function v = synthAt(yi, xi, ti)
% brain/flyPlume.mjs's synthAt: exact in double arithmetic. NaN where the hash is 7 mod 97.
h = mod(yi*7919 + xi*104729 + ti*1299709, 65521);
if mod(h, 97) == 7
    v = NaN;
else
    v = (h/65521 - 0.1) * (abs(xi - 108) < 20 + yi/10);
end
end
