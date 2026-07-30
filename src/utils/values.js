export const VALUES_STATUS = {
  match: {
    label: '符合',
    shortLabel: '已通过',
    description: '完整解锁三维量化',
  },
  partial: {
    label: '基本符合',
    shortLabel: '基本通过',
    description: '条件性解锁，仍需观察',
  },
  mismatch: {
    label: '不符合',
    shortLabel: '未通过',
    description: '止于三观筛选阶段',
  },
  unfilled: {
    label: '未填写',
    shortLabel: '待补充',
    description: '三观评价暂未填写',
  },
}

export const getValuesStatus = (status) => VALUES_STATUS[status] ?? VALUES_STATUS.unfilled
