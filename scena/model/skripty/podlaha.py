"""Schválená dlažba: 8 celých na šířku, 12 na délku, spára 3 mm, řezy u všech stěn"""
import cv2
from dlazba_lib import polozit,TX
A,SP=30,.3
x0=(284-(8*(A+SP)-SP))/2;y0=(403-(12*(A+SP)-SP))/2
cv2.imwrite(TX+'podlaha.png',polozit(284,403,x0,y0,12,seed=8))
