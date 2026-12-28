"""Strop: staré dřevo (schválené v místnosti) a palubky Tatran (hotový jen náhled, vzhled čeká na schválení)"""
import cv2,drevo_lib,palubky_lib
POLE=[(13,44),(54,145),(155,246),(256,284)]   # pole mezi trámy s přesahem do trámu, aby byla prkna doražená k nerovnému boku
cv2.imwrite(drevo_lib.TX+'strop-drevo.png',drevo_lib.strop(284,403,12,5,useky=POLE,pruhu=1)[0])
cv2.imwrite(drevo_lib.TX+'strop-palubky.png',palubky_lib.strop(284,403,12,9,useky=POLE)[0])
