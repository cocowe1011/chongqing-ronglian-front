/** 图片中的 9 种码垛品种，序号即 PLC 品种代码。 */
export const MES_PRODUCT_CATALOG = [
  {
    specCode: 1,
    productName: '口服液瓶用铝塑组合盖',
    specSize: '470*315*260-4#',
    weight: '15.5KG',
    usageType: '一次性利用',
    layerCount: '6层',
    remark: ''
  },
  {
    specCode: 2,
    productName: '口服液瓶用铝塑组合盖',
    specSize: '470*315*260-4#',
    weight: '15.5KG',
    usageType: '循环使用',
    layerCount: '6层',
    remark: '胶循环箱'
  },
  {
    specCode: 3,
    productName: '口服液瓶用铝塑组合盖',
    specSize: '480*325*290-6#',
    weight: '18.5KG',
    usageType: '一次性利用',
    layerCount: '5层',
    remark: ''
  },
  {
    specCode: 4,
    productName: '口服液瓶用易刺铝盖',
    specSize: '460*315*215-12#',
    weight: '10.5KG',
    usageType: '一次性利用',
    layerCount: '6层',
    remark: ''
  },
  {
    specCode: 5,
    productName: '输液瓶用铝塑组合盖',
    specSize: '480*330*350-10#',
    weight: '9.5KG',
    usageType: '一次性利用',
    layerCount: '5层',
    remark: ''
  },
  {
    specCode: 6,
    productName: '抗生素瓶用铝塑组合盖',
    specSize: '480*330*340-11#',
    weight: '10.5KG',
    usageType: '一次性利用',
    layerCount: '5层',
    remark: ''
  },
  {
    specCode: 7,
    productName: '抗生素瓶用铝塑组合盖',
    specSize: '480*325*290-7#',
    weight: '8.5KG',
    usageType: '一次性利用',
    layerCount: '5层',
    remark: ''
  },
  {
    specCode: 8,
    productName: '抗生素瓶用铝塑组合盖',
    specSize: '480*330*360-13#',
    weight: '10.5KG',
    usageType: '一次性利用',
    layerCount: '5层',
    remark: ''
  },
  {
    specCode: 9,
    productName: '抗生素瓶用铝塑组合盖',
    specSize: '515*385*300-14#',
    weight: '10.5KG',
    usageType: '一次性利用',
    layerCount: '5层',
    remark: ''
  }
];

export function mesProductByCode(code) {
  return (
    MES_PRODUCT_CATALOG.find((item) => item.specCode === Number(code)) || null
  );
}

export function mesProductLabel(code) {
  const item = mesProductByCode(code);
  if (!item) {
    return code == null || code === '' ? '--' : String(code);
  }
  return `${item.specCode} ${item.productName}`;
}

export function halfPalletLabel(code) {
  const map = {
    0: '无',
    1: '仅B',
    10: '仅A',
    11: 'AB'
  };
  const text = map[Number(code)];
  return text || '--';
}

export function pickRandomProduct() {
  const index = Math.floor(Math.random() * MES_PRODUCT_CATALOG.length);
  return MES_PRODUCT_CATALOG[index];
}

/** 同一工位两条货物。halfOnFirst 时只把第一条标成半托。 */
export function buildStationGoods(product, station, halfOnFirst) {
  return [0, 1].map((index) => ({
    station,
    specCode: product.specCode,
    productName: product.productName,
    specSize: product.specSize,
    weight: product.weight,
    usageType: product.usageType,
    layerCount: product.layerCount,
    remark: product.remark || '',
    halfPallet: halfOnFirst && index === 0 ? 1 : 0
  }));
}
