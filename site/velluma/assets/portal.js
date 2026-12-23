/* Velluma intro: the wordmark is a grey cover with the letters cut out.
   Pick a letter, scroll, and the page zooms through that letter into the hero. */
(() => {
  const portal = document.getElementById('portal');
  const pt = document.getElementById('pt');
  if (!portal || !pt) return;
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) { root.classList.remove('pt-hold'); return; }

  const DATA = {"w":4304,"h":740,"d":"M382.3 674.2C383.1 673.6 392.7 650.5 403.7 623.0C414.7 595.5 432.8 550.5 444.0 523.0C455.2 495.5 468.9 461.8 474.4 448.0C506.5 367.9 585.3 175.7 595.1 153.3C613.8 110.9 631.0 89.6 657.2 76.7C667.6 71.6 672.0 68.3 672.0 65.7C672.0 62.2 668.5 62.0 592.9 62.0L513.7 62.0L514.4 66.5C514.9 70.0 516.8 71.2 523.7 72.4C535.8 74.4 548.9 81.1 554.9 88.3C557.7 91.6 561.4 99.3 563.2 105.5C570.3 130.0 564.7 149.0 511.4 282.0C492.1 329.9 460.9 407.7 441.9 455.0C423.0 502.3 406.9 541.7 406.1 542.5C404.8 544.0 394.3 520.0 297.9 295.5C240.1 161.1 233.0 143.0 229.8 124.2C225.5 97.8 236.2 78.9 258.5 73.9C268.5 71.7 270.0 70.7 270.0 66.7L270.0 62.0L164.9 62.0L59.7 62.0L60.4 66.3C60.8 69.3 63.4 71.5 68.7 73.3C87.5 79.7 106.0 99.6 120.3 128.5C125.4 138.7 158.1 212.2 193.1 292.0C228.0 371.8 263.5 452.8 272.0 472.0C280.6 491.2 296.1 526.4 306.5 550.0C348.5 645.0 362.2 674.9 364.4 676.2C366.8 677.7 380.1 676.3 382.3 674.2ZM1177.6 593.7C1185.2 547.5 1189.4 516.6 1188.3 515.5C1187.3 514.5 1184.4 514.0 1181.8 514.3C1178.2 514.9 1175.7 518.4 1170.1 531.2C1160.2 553.7 1151.3 568.8 1138.9 584.0C1119.8 607.5 1090.2 628.7 1066.1 636.1C1035.9 645.5 1021.4 646.7 940.0 646.9L863.0 647.0L863.0 508.0L863.0 369.0L923.0 369.0C988.3 369.1 995.9 370.0 1016.6 380.4C1038.6 391.4 1053.4 412.0 1059.9 440.7C1062.9 453.8 1063.6 455.1 1068.6 455.6L1074.0 456.3L1074.0 358.1L1074.0 260.0L1068.2 260.0C1062.7 260.0 1062.3 260.6 1060.2 272.5C1055.7 298.4 1039.1 322.3 1018.5 332.7C998.4 342.9 989.3 344.0 923.2 344.0L862.0 344.0L862.5 214.5L863.0 85.0L938.0 85.1C1020.4 85.1 1033.1 86.5 1060.1 97.8C1098.3 113.8 1131.8 148.4 1148.3 188.8C1154.0 202.8 1155.0 204.0 1160.2 204.0C1164.0 204.0 1166.0 203.0 1166.0 201.1C1166.0 199.4 1161.0 168.2 1155.0 131.6C1149.0 95.1 1144.0 64.5 1144.0 63.6C1144.0 62.7 1046.3 62.0 926.9 62.0L709.7 62.0L710.4 66.3C710.9 69.7 713.4 71.4 721.5 73.6C734.5 77.2 748.4 89.0 754.8 101.8C765.3 122.6 765.0 115.7 765.0 367.0C765.0 614.9 765.1 611.7 755.8 630.3C750.3 641.2 735.1 653.6 722.7 657.2C711.4 660.5 709.0 662.5 710.8 667.1C711.7 669.6 742.2 670.0 938.5 670.0L1165.0 670.0L1177.6 593.7ZM1692.3 602.0C1698.5 565.1 1704.1 530.7 1704.8 525.5L1706.1 516.0L1699.3 516.0C1693.1 516.0 1692.3 516.7 1689.0 525.5C1677.3 556.6 1662.1 579.8 1639.5 601.1C1612.8 626.2 1591.8 636.8 1555.3 643.4C1540.7 646.0 1522.8 646.7 1466.0 646.8L1395.0 647.0L1395.0 396.0C1395.0 197.7 1395.5 142.1 1397.6 131.0C1400.9 113.7 1408.2 97.1 1416.6 88.3C1423.6 80.9 1440.4 72.1 1447.5 72.0C1451.0 72.0 1452.0 70.8 1452.0 67.0L1452.0 62.0L1347.5 62.5C1246.0 63.0 1243.0 63.1 1243.0 66.8C1243.0 69.8 1245.5 71.4 1253.5 73.6C1274.1 79.3 1289.3 98.5 1295.1 125.7C1299.3 145.6 1299.3 582.6 1295.1 604.6C1289.4 634.8 1274.2 652.8 1249.5 658.8C1245.3 659.8 1244.0 661.3 1244.0 665.0L1244.0 670.0L1462.5 669.5L1681.0 669.0L1692.3 602.0ZM2191.0 665.5C2191.5 663.0 2193.8 650.2 2195.9 637.0C2198.0 623.8 2203.5 591.6 2208.1 565.4C2213.1 537.0 2215.8 517.0 2214.7 515.9C2213.7 514.9 2210.4 514.8 2207.4 515.6C2202.7 516.8 2200.7 519.8 2195.0 533.7C2184.3 559.8 2171.4 579.0 2151.0 599.0C2130.5 619.2 2117.0 628.0 2095.8 635.2C2066.3 645.2 2050.6 646.7 1975.0 646.9L1905.0 647.0L1905.1 397.0C1905.1 204.3 1905.7 143.6 1907.6 132.0C1913.3 98.3 1929.9 77.7 1955.5 72.4C1961.1 71.2 1963.2 69.7 1963.6 66.4L1964.3 62.0L1859.1 62.0L1754.0 62.0L1754.0 66.8C1754.0 70.7 1755.3 71.8 1761.5 72.9C1779.7 76.3 1793.4 89.5 1801.5 111.7C1809.4 133.7 1810.3 162.7 1809.5 387.1C1808.7 610.9 1808.7 608.9 1798.2 629.5C1792.3 641.2 1777.3 653.5 1764.7 657.2C1755.6 659.8 1754.0 661.0 1754.0 665.1L1754.0 670.0L1972.0 670.0L2189.9 670.0L2191.0 665.5ZM2570.6 677.8C2658.1 664.7 2717.5 617.5 2742.0 541.5C2752.7 508.3 2752.5 511.9 2753.9 320.0C2755.2 148.1 2755.4 140.5 2759.3 127.8C2764.6 110.2 2771.9 98.2 2783.2 88.3C2791.6 80.8 2810.0 72.0 2817.1 72.0C2818.9 72.0 2820.0 70.1 2820.0 67.0L2820.0 62.0L2738.9 62.0L2657.7 62.0L2658.4 66.4C2658.9 69.7 2661.2 71.3 2668.4 73.2C2688.7 78.3 2706.2 93.3 2715.4 113.4C2725.9 136.2 2726.2 143.5 2725.4 324.4C2724.8 472.6 2724.3 492.5 2721.3 505.0C2711.1 547.2 2699.3 570.8 2677.0 593.2C2645.6 625.0 2611.5 638.3 2562.0 638.3C2508.0 638.2 2470.3 624.6 2439.8 594.2C2421.8 576.2 2410.4 557.6 2402.2 532.9C2389.7 495.5 2389.5 491.7 2388.5 328.8C2387.6 171.2 2388.8 136.3 2395.9 113.8C2402.5 92.4 2419.1 76.6 2438.6 72.9C2444.7 71.8 2446.0 70.7 2446.0 66.8L2446.0 62.0L2341.5 62.5C2240.4 63.0 2237.0 63.1 2237.0 66.8C2237.0 69.6 2239.5 71.3 2247.0 73.5C2266.3 79.1 2281.1 94.5 2287.0 114.9C2292.9 135.3 2293.9 164.8 2294.0 320.0C2294.0 486.9 2294.5 496.8 2304.1 531.6C2325.5 610.0 2385.3 659.6 2478.0 676.0C2502.2 680.2 2548.4 681.2 2570.6 677.8ZM3026.0 665.1C3026.0 661.0 3024.6 659.8 3017.5 657.9C2998.0 652.6 2981.5 638.5 2973.8 620.5C2963.0 595.4 2963.3 602.7 2962.6 359.0C2962.1 228.3 2962.6 133.9 2963.6 135.0C2964.6 136.1 2971.5 151.4 2978.9 169.0C2995.5 208.0 3066.9 372.5 3107.0 464.0C3123.2 500.9 3143.5 547.2 3152.1 567.0C3160.7 586.8 3174.4 617.9 3182.5 636.0L3197.4 669.0L3208.2 669.6L3219.0 670.2L3224.6 655.6C3231.9 636.8 3288.8 496.9 3333.4 388.0C3352.6 341.2 3383.7 264.9 3402.6 218.4L3437.0 133.9L3438.0 253.4C3438.6 319.2 3438.9 422.5 3438.8 483.0C3438.7 577.0 3438.2 595.0 3435.4 606.6C3428.8 634.1 3415.1 650.8 3393.8 657.2C3383.8 660.2 3382.0 661.5 3382.0 665.4L3382.0 670.0L3486.0 670.0L3590.0 670.0L3590.0 665.2C3590.0 661.1 3588.3 659.8 3579.0 656.9C3556.8 649.9 3541.9 630.6 3536.8 602.1C3532.7 579.1 3532.8 150.8 3536.9 129.4C3540.2 111.9 3547.1 97.2 3556.4 87.9C3563.2 81.2 3580.4 72.1 3586.5 72.0C3588.9 72.0 3590.0 70.4 3590.0 67.0L3590.0 62.0L3512.6 62.5L3435.3 63.0L3425.9 86.0C3386.4 183.1 3370.3 222.8 3342.1 292.0C3324.4 335.4 3294.9 408.1 3276.5 453.5C3258.2 498.9 3242.7 536.0 3242.0 536.0C3241.3 536.0 3229.4 509.7 3215.5 477.5C3201.6 445.3 3180.2 396.1 3168.0 368.0C3130.2 281.0 3074.2 151.0 3055.1 106.0L3036.9 63.0L2955.9 63.0C2877.0 63.0 2875.0 63.1 2875.0 66.9C2875.0 69.8 2876.9 71.2 2882.6 72.4C2903.0 76.6 2919.0 93.8 2928.6 122.0L2933.0 135.0L2933.6 353.8C2934.2 589.3 2934.2 589.3 2923.8 617.0C2916.2 637.5 2900.1 653.0 2881.1 658.2C2875.4 659.8 2874.0 661.2 2874.0 665.1L2874.0 670.0L2950.0 670.0L3026.0 670.0L3026.0 665.1ZM3780.0 665.2C3780.0 661.2 3778.5 660.1 3770.7 658.1C3744.0 651.4 3730.0 635.3 3730.0 611.4C3730.0 592.3 3740.6 560.2 3770.4 488.8L3780.8 464.0L3898.4 464.5L4016.1 465.0L4029.2 495.0C4065.2 577.7 4069.9 589.7 4073.3 606.2C4076.2 620.6 4076.4 624.8 4074.3 631.6C4071.0 642.8 4062.1 651.0 4047.9 656.2C4037.9 659.8 4036.0 661.3 4036.0 665.3L4036.0 670.0L4141.0 670.0L4246.0 670.0L4246.0 665.3C4246.0 661.5 4244.2 659.8 4237.0 657.1C4223.3 651.9 4205.5 637.7 4196.1 624.7C4186.1 610.9 4174.0 586.0 4142.0 514.0C4129.0 484.9 4113.0 448.9 4106.4 434.0C4099.8 419.1 4085.6 387.2 4075.0 363.0C4064.3 338.8 4032.6 267.3 4004.6 204.1C3976.6 140.9 3950.5 81.3 3946.5 71.5L3939.2 53.8L3931.3 54.4L3923.4 55.0L3911.9 82.0C3905.6 96.8 3893.2 126.1 3884.4 147.0C3875.6 167.9 3839.8 251.6 3805.0 333.0C3770.1 414.4 3732.1 503.5 3720.6 531.0C3682.4 622.0 3668.5 643.2 3638.9 655.3C3631.4 658.4 3630.0 659.9 3630.0 664.5L3630.0 670.0L3705.0 670.0L3780.0 670.0L3780.0 665.2ZM3802.0 412.5C3808.4 397.4 3826.4 354.4 3842.0 317.0C3857.7 279.6 3875.9 235.9 3882.4 220.0C3889.0 204.1 3895.0 190.3 3895.7 189.5C3896.5 188.7 3901.5 198.6 3906.9 211.5C3914.5 229.8 3960.5 335.9 4002.2 431.5L4005.9 440.0L3898.2 440.0L3790.5 440.0L3802.0 412.5Z","letters":[{"ch":"V","tx":225,"ty":247,"r":47.1,"x":60,"y":62,"w":611,"h":615,"d":"M382.3 674.2C383.1 673.6 392.7 650.5 403.7 623.0C414.7 595.5 432.8 550.5 444.0 523.0C455.2 495.5 468.9 461.8 474.4 448.0C506.5 367.9 585.3 175.7 595.1 153.3C613.8 110.9 631.0 89.6 657.2 76.7C667.6 71.6 672.0 68.3 672.0 65.7C672.0 62.2 668.5 62.0 592.9 62.0L513.7 62.0L514.4 66.5C514.9 70.0 516.8 71.2 523.7 72.4C535.8 74.4 548.9 81.1 554.9 88.3C557.7 91.6 561.4 99.3 563.2 105.5C570.3 130.0 564.7 149.0 511.4 282.0C492.1 329.9 460.9 407.7 441.9 455.0C423.0 502.3 406.9 541.7 406.1 542.5C404.8 544.0 394.3 520.0 297.9 295.5C240.1 161.1 233.0 143.0 229.8 124.2C225.5 97.8 236.2 78.9 258.5 73.9C268.5 71.7 270.0 70.7 270.0 66.7L270.0 62.0L164.9 62.0L59.7 62.0L60.4 66.3C60.8 69.3 63.4 71.5 68.7 73.3C87.5 79.7 106.0 99.6 120.3 128.5C125.4 138.7 158.1 212.2 193.1 292.0C228.0 371.8 263.5 452.8 272.0 472.0C280.6 491.2 296.1 526.4 306.5 550.0C348.5 645.0 362.2 674.9 364.4 676.2C366.8 677.7 380.1 676.3 382.3 674.2Z"},{"ch":"E","tx":815,"ty":356,"r":49.6,"x":711,"y":62,"w":479,"h":608,"d":"M1177.6 593.7C1185.2 547.5 1189.4 516.6 1188.3 515.5C1187.3 514.5 1184.4 514.0 1181.8 514.3C1178.2 514.9 1175.7 518.4 1170.1 531.2C1160.2 553.7 1151.3 568.8 1138.9 584.0C1119.8 607.5 1090.2 628.7 1066.1 636.1C1035.9 645.5 1021.4 646.7 940.0 646.9L863.0 647.0L863.0 508.0L863.0 369.0L923.0 369.0C988.3 369.1 995.9 370.0 1016.6 380.4C1038.6 391.4 1053.4 412.0 1059.9 440.7C1062.9 453.8 1063.6 455.1 1068.6 455.6L1074.0 456.3L1074.0 358.1L1074.0 260.0L1068.2 260.0C1062.7 260.0 1062.3 260.6 1060.2 272.5C1055.7 298.4 1039.1 322.3 1018.5 332.7C998.4 342.9 989.3 344.0 923.2 344.0L862.0 344.0L862.5 214.5L863.0 85.0L938.0 85.1C1020.4 85.1 1033.1 86.5 1060.1 97.8C1098.3 113.8 1131.8 148.4 1148.3 188.8C1154.0 202.8 1155.0 204.0 1160.2 204.0C1164.0 204.0 1166.0 203.0 1166.0 201.1C1166.0 199.4 1161.0 168.2 1155.0 131.6C1149.0 95.1 1144.0 64.5 1144.0 63.6C1144.0 62.7 1046.3 62.0 926.9 62.0L709.7 62.0L710.4 66.3C710.9 69.7 713.4 71.4 721.5 73.6C734.5 77.2 748.4 89.0 754.8 101.8C765.3 122.6 765.0 115.7 765.0 367.0C765.0 614.9 765.1 611.7 755.8 630.3C750.3 641.2 735.1 653.6 722.7 657.2C711.4 660.5 709.0 662.5 710.8 667.1C711.7 669.6 742.2 670.0 938.5 670.0L1165.0 670.0L1177.6 593.7Z"},{"ch":"L","tx":1346,"ty":257,"r":49.0,"x":1243,"y":62,"w":463,"h":608,"d":"M1692.3 602.0C1698.5 565.1 1704.1 530.7 1704.8 525.5L1706.1 516.0L1699.3 516.0C1693.1 516.0 1692.3 516.7 1689.0 525.5C1677.3 556.6 1662.1 579.8 1639.5 601.1C1612.8 626.2 1591.8 636.8 1555.3 643.4C1540.7 646.0 1522.8 646.7 1466.0 646.8L1395.0 647.0L1395.0 396.0C1395.0 197.7 1395.5 142.1 1397.6 131.0C1400.9 113.7 1408.2 97.1 1416.6 88.3C1423.6 80.9 1440.4 72.1 1447.5 72.0C1451.0 72.0 1452.0 70.8 1452.0 67.0L1452.0 62.0L1347.5 62.5C1246.0 63.0 1243.0 63.1 1243.0 66.8C1243.0 69.8 1245.5 71.4 1253.5 73.6C1274.1 79.3 1289.3 98.5 1295.1 125.7C1299.3 145.6 1299.3 582.6 1295.1 604.6C1289.4 634.8 1274.2 652.8 1249.5 658.8C1245.3 659.8 1244.0 661.3 1244.0 665.0L1244.0 670.0L1462.5 669.5L1681.0 669.0L1692.3 602.0Z"},{"ch":"L","tx":1856,"ty":244,"r":48.0,"x":1753,"y":62,"w":464,"h":608,"d":"M2191.0 665.5C2191.5 663.0 2193.8 650.2 2195.9 637.0C2198.0 623.8 2203.5 591.6 2208.1 565.4C2213.1 537.0 2215.8 517.0 2214.7 515.9C2213.7 514.9 2210.4 514.8 2207.4 515.6C2202.7 516.8 2200.7 519.8 2195.0 533.7C2184.3 559.8 2171.4 579.0 2151.0 599.0C2130.5 619.2 2117.0 628.0 2095.8 635.2C2066.3 645.2 2050.6 646.7 1975.0 646.9L1905.0 647.0L1905.1 397.0C1905.1 204.3 1905.7 143.6 1907.6 132.0C1913.3 98.3 1929.9 77.7 1955.5 72.4C1961.1 71.2 1963.2 69.7 1963.6 66.4L1964.3 62.0L1859.1 62.0L1754.0 62.0L1754.0 66.8C1754.0 70.7 1755.3 71.8 1761.5 72.9C1779.7 76.3 1793.4 89.5 1801.5 111.7C1809.4 133.7 1810.3 162.7 1809.5 387.1C1808.7 610.9 1808.7 608.9 1798.2 629.5C1792.3 641.2 1777.3 653.5 1764.7 657.2C1755.6 659.8 1754.0 661.0 1754.0 665.1L1754.0 670.0L1972.0 670.0L2189.9 670.0L2191.0 665.5Z"},{"ch":"U","tx":2344,"ty":493,"r":48.4,"x":2237,"y":62,"w":583,"h":619,"d":"M2570.6 677.8C2658.1 664.7 2717.5 617.5 2742.0 541.5C2752.7 508.3 2752.5 511.9 2753.9 320.0C2755.2 148.1 2755.4 140.5 2759.3 127.8C2764.6 110.2 2771.9 98.2 2783.2 88.3C2791.6 80.8 2810.0 72.0 2817.1 72.0C2818.9 72.0 2820.0 70.1 2820.0 67.0L2820.0 62.0L2738.9 62.0L2657.7 62.0L2658.4 66.4C2658.9 69.7 2661.2 71.3 2668.4 73.2C2688.7 78.3 2706.2 93.3 2715.4 113.4C2725.9 136.2 2726.2 143.5 2725.4 324.4C2724.8 472.6 2724.3 492.5 2721.3 505.0C2711.1 547.2 2699.3 570.8 2677.0 593.2C2645.6 625.0 2611.5 638.3 2562.0 638.3C2508.0 638.2 2470.3 624.6 2439.8 594.2C2421.8 576.2 2410.4 557.6 2402.2 532.9C2389.7 495.5 2389.5 491.7 2388.5 328.8C2387.6 171.2 2388.8 136.3 2395.9 113.8C2402.5 92.4 2419.1 76.6 2438.6 72.9C2444.7 71.8 2446.0 70.7 2446.0 66.8L2446.0 62.0L2341.5 62.5C2240.4 63.0 2237.0 63.1 2237.0 66.8C2237.0 69.6 2239.5 71.3 2247.0 73.5C2266.3 79.1 2281.1 94.5 2287.0 114.9C2292.9 135.3 2293.9 164.8 2294.0 320.0C2294.0 486.9 2294.5 496.8 2304.1 531.6C2325.5 610.0 2385.3 659.6 2478.0 676.0C2502.2 680.2 2548.4 681.2 2570.6 677.8Z"},{"ch":"M","tx":3486,"ty":244,"r":48.0,"x":2874,"y":62,"w":717,"h":608,"d":"M3026.0 665.1C3026.0 661.0 3024.6 659.8 3017.5 657.9C2998.0 652.6 2981.5 638.5 2973.8 620.5C2963.0 595.4 2963.3 602.7 2962.6 359.0C2962.1 228.3 2962.6 133.9 2963.6 135.0C2964.6 136.1 2971.5 151.4 2978.9 169.0C2995.5 208.0 3066.9 372.5 3107.0 464.0C3123.2 500.9 3143.5 547.2 3152.1 567.0C3160.7 586.8 3174.4 617.9 3182.5 636.0L3197.4 669.0L3208.2 669.6L3219.0 670.2L3224.6 655.6C3231.9 636.8 3288.8 496.9 3333.4 388.0C3352.6 341.2 3383.7 264.9 3402.6 218.4L3437.0 133.9L3438.0 253.4C3438.6 319.2 3438.9 422.5 3438.8 483.0C3438.7 577.0 3438.2 595.0 3435.4 606.6C3428.8 634.1 3415.1 650.8 3393.8 657.2C3383.8 660.2 3382.0 661.5 3382.0 665.4L3382.0 670.0L3486.0 670.0L3590.0 670.0L3590.0 665.2C3590.0 661.1 3588.3 659.8 3579.0 656.9C3556.8 649.9 3541.9 630.6 3536.8 602.1C3532.7 579.1 3532.8 150.8 3536.9 129.4C3540.2 111.9 3547.1 97.2 3556.4 87.9C3563.2 81.2 3580.4 72.1 3586.5 72.0C3588.9 72.0 3590.0 70.4 3590.0 67.0L3590.0 62.0L3512.6 62.5L3435.3 63.0L3425.9 86.0C3386.4 183.1 3370.3 222.8 3342.1 292.0C3324.4 335.4 3294.9 408.1 3276.5 453.5C3258.2 498.9 3242.7 536.0 3242.0 536.0C3241.3 536.0 3229.4 509.7 3215.5 477.5C3201.6 445.3 3180.2 396.1 3168.0 368.0C3130.2 281.0 3074.2 151.0 3055.1 106.0L3036.9 63.0L2955.9 63.0C2877.0 63.0 2875.0 63.1 2875.0 66.9C2875.0 69.8 2876.9 71.2 2882.6 72.4C2903.0 76.6 2919.0 93.8 2928.6 122.0L2933.0 135.0L2933.6 353.8C2934.2 589.3 2934.2 589.3 2923.8 617.0C2916.2 637.5 2900.1 653.0 2881.1 658.2C2875.4 659.8 2874.0 661.2 2874.0 665.1L2874.0 670.0L2950.0 670.0L3026.0 670.0L3026.0 665.1Z"},{"ch":"A","tx":4052,"ty":433,"r":48.2,"x":3629,"y":54,"w":616,"h":616,"d":"M3780.0 665.2C3780.0 661.2 3778.5 660.1 3770.7 658.1C3744.0 651.4 3730.0 635.3 3730.0 611.4C3730.0 592.3 3740.6 560.2 3770.4 488.8L3780.8 464.0L3898.4 464.5L4016.1 465.0L4029.2 495.0C4065.2 577.7 4069.9 589.7 4073.3 606.2C4076.2 620.6 4076.4 624.8 4074.3 631.6C4071.0 642.8 4062.1 651.0 4047.9 656.2C4037.9 659.8 4036.0 661.3 4036.0 665.3L4036.0 670.0L4141.0 670.0L4246.0 670.0L4246.0 665.3C4246.0 661.5 4244.2 659.8 4237.0 657.1C4223.3 651.9 4205.5 637.7 4196.1 624.7C4186.1 610.9 4174.0 586.0 4142.0 514.0C4129.0 484.9 4113.0 448.9 4106.4 434.0C4099.8 419.1 4085.6 387.2 4075.0 363.0C4064.3 338.8 4032.6 267.3 4004.6 204.1C3976.6 140.9 3950.5 81.3 3946.5 71.5L3939.2 53.8L3931.3 54.4L3923.4 55.0L3911.9 82.0C3905.6 96.8 3893.2 126.1 3884.4 147.0C3875.6 167.9 3839.8 251.6 3805.0 333.0C3770.1 414.4 3732.1 503.5 3720.6 531.0C3682.4 622.0 3668.5 643.2 3638.9 655.3C3631.4 658.4 3630.0 659.9 3630.0 664.5L3630.0 670.0L3705.0 670.0L3780.0 670.0L3780.0 665.2ZM3802.0 412.5C3808.4 397.4 3826.4 354.4 3842.0 317.0C3857.7 279.6 3875.9 235.9 3882.4 220.0C3889.0 204.1 3895.0 190.3 3895.7 189.5C3896.5 188.7 3901.5 198.6 3906.9 211.5C3914.5 229.8 3960.5 335.9 4002.2 431.5L4005.9 440.0L3898.2 440.0L3790.5 440.0L3802.0 412.5Z"}]};
  const W = DATA.w, H = DATA.h, NS = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);
  const svg = $('pt-svg'), cover = $('pt-cover'), hls = $('pt-hls'), picks = $('pt-picks'), shade = $('pt-shade');
  const zoom = $('pt-zoom'), mark = $('pt-mark'), tint = $('pt-tint'), hint = $('pt-hint'), top = $('pt-top'), skip = $('pt-skip'), now = $('pt-now');
  const hero = portal.querySelector('.hero');
  const rainEl = $('pt-rain');
  const SEEN = 'velluma-intro-seen';
  const store = { get() { try { return sessionStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }, set() { try { sessionStorage.setItem(SEEN, '1'); } catch (e) {} } };

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const B = 3 * W;
  cover.setAttribute('d', `M${-B} ${-B}H${W + B}V${H + B}H${-B}Z` + DATA.d);
  shade.setAttribute('cx', W / 2); shade.setAttribute('cy', H / 2); shade.setAttribute('r', W * 0.9);
  [['0', '#EEF0F3'], ['0.45', '#E3E6EA'], ['0.8', '#D3D7DD'], ['1', '#C5CAD1']].forEach(([o, c]) => {
    const s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', c); shade.appendChild(s);
  });

  let sel = 0;
  const pickEls = [];
  DATA.letters.forEach((L, i) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', L.d); p.setAttribute('class', 'pt-hl'); p.setAttribute('fill-rule', 'evenodd');
    hls.appendChild(p);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pt-pick';
    b.style.left = (L.x / W * 100) + '%'; b.style.top = (L.y / H * 100) + '%';
    b.style.width = (L.w / W * 100) + '%'; b.style.height = (L.h / H * 100) + '%';
    b.setAttribute('aria-label', `Enter through the letter ${L.ch}${i === 3 ? ' (second L)' : ''}`);
    const on = () => p.classList.add('on'), off = () => p.classList.remove('on');
    b.addEventListener('mouseenter', on); b.addEventListener('mouseleave', off);
    b.addEventListener('focus', on); b.addEventListener('blur', off);
    b.addEventListener('click', () => choose(i, true));
    picks.appendChild(b); pickEls.push(b);
  });

  const scrollToY = (y, dur) => {
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: dur || 1.4 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };
  const endY = () => portal.offsetTop + portal.offsetHeight - innerHeight;

  function choose(i, go) {
    sel = i;
    pickEls.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
    now.textContent = `Entering through the ${DATA.letters[i].ch}`;
    if (go && scrollY < portal.offsetTop + 4) scrollToY(portal.offsetTop + innerHeight * 0.4, 1.1);
    render();
  }

  // Skip button and the header logo jump past the intro instead of replaying it
  skip.addEventListener('click', () => { store.set(); window.scrollTo({ top: endY(), behavior: 'instant' }); });
  // keyboard and screen-reader users who move into the hero skip straight past the intro
  hero.addEventListener('focusin', () => { if (scrollY < endY() - 2) { store.set(); window.scrollTo({ top: endY(), behavior: 'instant' }); } });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#top"]');
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    store.set(); window.scrollTo({ top: endY(), behavior: 'instant' });
  }, true);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function render() {
    const vw = innerWidth, vh = innerHeight;
    const p = clamp((scrollY - portal.offsetTop) / Math.max(1, portal.offsetHeight - vh));
    const q = clamp(p / 0.8);            // zoom over the first 80%, then hold on the hero

    const L = DATA.letters[sel];
    const k = mark.offsetWidth / W;
    const tx = mark.offsetLeft + L.tx * k, ty = mark.offsetTop + L.ty * k;
    const sMax = 1.25 * Math.hypot(vw, vh) / 2 / (L.r * k);   // stroke ends up covering the screen
    const s = Math.exp(Math.log(sMax) * easeInOut(q));
    const m = smooth(0, 0.45, q);
    const cx = tx + (vw / 2 - tx) * m, cy = ty + (vh / 2 - ty) * m;
    zoom.style.transform = `translate(${cx - s * tx}px, ${cy - s * ty}px) scale(${s})`;

    const gone = q >= 0.999;
    pt.style.visibility = gone ? 'hidden' : 'visible';
    tint.style.opacity = 1 - smooth(0.18, 0.62, q);
    hero.style.transform = `scale(${1.12 - 0.12 * smooth(0.2, 1, q)})`;
    const intro = 1 - smooth(0, 0.08, q);
    if (rainEl) rainEl.style.opacity = intro;
    hint.style.opacity = intro; top.style.opacity = intro; hls.style.opacity = intro; skip.style.opacity = 1 - smooth(0.5, 0.8, q);
    picks.style.visibility = q > 0.04 ? 'hidden' : 'visible';
    skip.style.visibility = q > 0.8 ? 'hidden' : 'visible';
    if (q > 0.7) root.classList.remove('pt-hold');
    if (gone) store.set();
  }

  let raf = 0;
  const queue = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  choose(0, false);


  /* ---------- repeat visits: if the intro was already seen this session, land on the hero ---------- */
  const ref = document.referrer;
  let internal = false;
  try { internal = !!ref && new URL(ref).origin === location.origin && !/mobile\.html/.test(ref); } catch (e) {}
  const hash = decodeURIComponent(location.hash.slice(1));
  const navType = (performance.getEntriesByType('navigation')[0] || {}).type;
  if (store.get() || internal || hash) {
    root.classList.remove('pt-hold');
    pt.classList.remove('loading');
    store.set();
    // a reload or back/forward keeps the browser's own scroll position (or lands on the hero if there is none)
    if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
    if (navType === 'reload' || navType === 'back_forward') {
      addEventListener('load', () => setTimeout(() => { if (scrollY < 10) window.scrollTo({ top: endY(), behavior: 'instant' }); render(); }, 80), { once: true });
    } else {
      const jump = () => {
        const t = hash && hash !== 'top' ? document.getElementById(hash) : null;
        const y = t ? t.getBoundingClientRect().top + scrollY : endY();
        window.scrollTo({ top: y, behavior: 'instant' });
        render();
      };
      jump(); requestAnimationFrame(jump);
      addEventListener('load', () => { jump(); setTimeout(jump, 60); }, { once: true });
    }
    return;
  }

  /* ---------- faint rain drifting over the grey, tying in "Wear the weather" ---------- */
  if (rainEl) {
    const ctx = rainEl.getContext('2d');
    let w = 0, h = 0, drops = [];
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight; rainEl.width = w * d; rainEl.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      drops = Array.from({ length: Math.round(w / 14) }, () => ({ x: Math.random() * w, y: Math.random() * h, l: 14 + Math.random() * 30, v: 4 + Math.random() * 6, a: 0.05 + Math.random() * 0.08 }));
    };
    size(); addEventListener('resize', size);
    (function draw() {
      if (pt.style.visibility !== 'hidden' && rainEl.style.opacity !== '0') {
        ctx.clearRect(0, 0, w, h); ctx.lineWidth = 1; ctx.lineCap = 'round';
        for (const p of drops) {
          p.y += p.v; p.x -= p.v * 0.12;
          if (p.y - p.l > h) { p.y = -10; p.x = Math.random() * (w + 60); }
          ctx.strokeStyle = `rgba(31,44,86,${p.a})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.l * 0.12, p.y - p.l); ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---------- show the letters are clickable: a light passes over them, until the visitor engages ---------- */
  const hlEls = [...hls.children];
  let touched = false;
  const engage = () => { touched = true; };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, engage, { once: true, passive: true }));
  picks.addEventListener('pointerover', engage);
  function cue() {
    if (touched || scrollY > portal.offsetTop + 5) return;
    hlEls.forEach((p, i) => {
      setTimeout(() => p.classList.add('cue'), i * 130);
      setTimeout(() => p.classList.remove('cue'), i * 130 + 520);
    });
    setTimeout(cue, 7000);
  }

  /* ---------- the wordmark is the loading screen ----------
     data-loader="line": a navy line under the wordmark fills as the page loads
     data-loader="fill": each letter fills with navy from the bottom, with a moving liquid surface */
  const mode = pt.dataset.loader;
  if (!mode) { setTimeout(cue, 1200); return; }
  const empty = $('pt-empty'), bar = $('pt-bar'), pct = $('pt-pct');
  pt.classList.add('loading');
  root.style.overflow = 'hidden';
  const lock = () => window.__lenis && window.__lenis.stop();
  lock(); setTimeout(lock, 0);

  // each letter fills at its own pace, as if poured one at a time
  const OFF = [0.06, 0.22, 0.12, 0.28, 0, 0.17, 0.09], SPREAD = 0.28;
  let ectx = null, ew = 0, eh = 0;
  if (mode === 'fill' && empty) {
    ectx = empty.getContext('2d');
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); ew = innerWidth; eh = innerHeight; empty.width = ew * d; empty.height = eh * d; ectx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
  }
  function paintFill(v, t) {
    ectx.clearRect(0, 0, ew, eh);
    const k = mark.offsetWidth / W, ox = mark.offsetLeft, oy = mark.offsetTop;
    const Ls = DATA.letters;
    Ls.forEach((L, i) => {
      const p = Math.min(1, Math.max(0, v * (1 + SPREAD) - OFF[i]));
      if (p >= 1) return;
      // column for this letter, split at the midpoint with its neighbours
      const left = i === 0 ? ox + L.x * k - 20 : ox + ((Ls[i - 1].x + Ls[i - 1].w + L.x) / 2) * k;
      const right = i === Ls.length - 1 ? ox + (L.x + L.w) * k + 20 : ox + ((L.x + L.w + Ls[i + 1].x) / 2) * k;
      const top = oy + L.y * k - 6, hgt = L.h * k, base = oy + (L.y + L.h) * k + 2;
      const level = base - (base - top) * p;
      const amp = hgt * 0.045 * (1 - 0.6 * p), f = 2 * Math.PI / (hgt * 0.9), ph = t * 0.0035 + i * 1.7;
      const ys = x => level + amp * Math.sin(x * f + ph) + amp * 0.4 * Math.sin(x * f * 2.3 - ph * 1.3);
      ectx.beginPath(); ectx.moveTo(left, top - 10); ectx.lineTo(right, top - 10);
      for (let x = right; x >= left; x -= 3) ectx.lineTo(x, ys(x));
      ectx.lineTo(left, ys(left)); ectx.closePath();
      ectx.fillStyle = '#C9D0DC'; ectx.fill();
      ectx.beginPath();
      for (let x = left; x <= right; x += 3) x === left ? ectx.moveTo(x, ys(x)) : ectx.lineTo(x, ys(x));
      ectx.strokeStyle = 'rgba(236,239,244,.9)'; ectx.lineWidth = Math.max(1.5, hgt * 0.02); ectx.stroke();
    });
  }

  const imgs = [...document.images].filter(im => im.loading !== 'lazy');
  let fontsDone = false, winDone = document.readyState === 'complete';
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fontsDone = true; });
  addEventListener('load', () => { winDone = true; }, { once: true });
  const t0 = performance.now();
  let shown = 0, finished = false;

  function finish() {
    finished = true;
    pt.classList.remove('loading'); pt.classList.add('loaded');
    root.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    setTimeout(() => { if (empty) empty.style.display = 'none'; }, 900);
    setTimeout(cue, 1100);
  }
  (function tick(nowT) {
    if (finished) return;
    const done = imgs.filter(im => im.complete).length;
    let real = ((imgs.length ? done / imgs.length : 1) * 0.85) + (fontsDone ? 0.15 : 0);
    if (winDone) real = 1;
    if (nowT - t0 > 6000) real = 1;            // never hold anyone for long
    // fill never outruns a short minimum, so the pour reads even on fast connections
    const floor = Math.min(1, (nowT - t0) / 1100);
    const target = mode === 'fill' ? Math.min(real, floor) : real;
    shown += (target - shown) * (target === 1 ? 0.14 : 0.08);
    if (target === 1 && shown > 0.995) shown = 1;
    if (mode === 'line') { bar.style.transform = `scaleX(${shown})`; pct.textContent = String(Math.round(shown * 100)).padStart(2, '0'); }
    else if (ectx) paintFill(shown, nowT);
    if (shown >= 1) { if (ectx) paintFill(1, nowT); setTimeout(finish, 250); return; }
    requestAnimationFrame(tick);
  })(t0);
})();
