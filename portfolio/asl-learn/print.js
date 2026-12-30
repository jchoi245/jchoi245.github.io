// Positions measured from the printed handbook, in units of 1/900 of a panel's width.
// hand: left, top, width. cap: right edge. low: left edge, baseline. title: left, top, width (from titles/*.png).
// A, C, E… sit in the top half of a panel; B, D, F… in the bottom half.
const ROWS = `
A 369 133 273 853 308 417 39 70 409
B 210 716 203 556 120 1074 452 953 403
C 425 72 323 848 389 376 39 70 470
D 174 716 225 564 83 1114 452 975 310
E 499 109 251 852 414 406 41 69 277
F 203 709 232 537 166 1118 452 974 323
G 388 125 300 887 296 390 39 70 0
H 147 816 462 767 91 1108 344 1035 537
I 474 114 246 767 450 462 41 70 287
J 39 799 447 520 93 1050 421 953 466
K 439 49 214 851 351 443 41 72 286
L 184 717 331 626 158 1099 512 979 279
M 400 138 226 884 264 371 39 70 295
N 157 817 216 572 72 1086 389 979 486
O 435 130 250 871 340 403 39 70 395
P 172 859 351 676 93 1052 474 963 405
Q 401 158 297 878 305 400 40 70 209
R 187 717 172 534 137 1105 474 963 261
S 444 158 227 801 388 421 40 70 422
T 185 819 224 497 139 1096 473 963 377
U 471 66 177 833 380 448 39 69 452
V 183 748 187 537 85 1120 384 963 491
W 369 67 229 886 225 449 37 70 372
X 171 757 252 617 63 1076 472 964 345
Y 403 95 313 843 295 387 37 70 506
Z 177 763 392 614 86 1087 487 994 389`;

export const PRINT = Object.fromEntries(ROWS.trim().split('\n').map(r => {
  const [l, ...n] = r.split(' '), [hx, hy, hw, cr, lx, ly, tx, ty, tw] = n.map(Number);
  const top = 'ACEGIKMOQSUWY'.includes(l) ? 0 : 671;       // where this half of the panel starts
  return [l, { half: top ? 'bottom' : 'top', hx, hy: hy - top, hw, cr, lx, ly: ly - top, tx, ty: ty - top, tw }];
}));
