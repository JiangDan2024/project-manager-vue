/**
 * 规范路径，避免//等不规范路径
 * @param {String} path
 * @returns
 */
export function getNormalPath(path) {
  if (path.length === 0 || !path || path == 'undefined') {
    return path
  }
  let res = path.replace('//', '/')
  if (res[res.length - 1] == '/') {
    return res.slice(0, res.length - 1)
  }
  return res
}

//向参数中加入日期范围
export function addDateRange(params, dateRange, propName) {
  //防御性判断，避免非数组导致的报错
  let search = typeof params === 'object' && params !== null && !Array.isArray(params) ? params : {}
  dateRange = Array.isArray(dateRange) ? dateRange : []
  if (typeof propName === 'undefined') {
    params['beginTime'] = dateRange[0]
    params['endTime'] = dateRange[1]
  } else {
    params['begin' + propName] = dateRange[0]
    params['end' + propName] = dateRange[1]
  }
  return params
}

//转换字符串，把null和undefined转为""
export function parseStrEmpty(str) {
  if (!str || str == 'undefined' || str == 'null') {
    return ''
  }
  return str
}

//清空表单报错状态
export function resetForm(refName) {
  if (this.$refs[refName]) {
    this.$refs[refName].resetFields()
  }
}

/**
 * get请求中的参数进行处理
 * @param {Object} params
 */
export function tansParams(params) {
  let result = ''
  //遍历对象中的键值对
  for (const propName of Object.keys(params)) {
    const value = params[propName]
    const part = encodeURIComponent(propName) + '='
    //过滤掉无意义的值
    if (value !== null && value !== '' && typeof value !== 'undefined') {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          const subParams = propName + '[' + key + ']'
          const subPart = encodeURIComponent(subParams) + '='
          result += subPart + encodeURIComponent(value[key]) + '&'
        }
      } else {
        result += part + encodeURIComponent(value) + '&'
      }
    }
  }
  return result
}

/**
 * 从 Content-Disposition 响应头中提取文件名
 * @param {string} contentDisposition 响应头字段
 * @returns {string} 提取并解码后的文件名
 */
export function getFileNameFromContentDisposition(contentDisposition) {
  // 1. 兜底默认文件名
  const defaultName = '导出数据.xlsx'
  if (!contentDisposition) return defaultName

  // 2. 优先匹配 filename*=UTF-8''xxx 这种支持中文的格式
  // 匹配 filename*= 后面的内容，直到遇到分号或字符串结尾
  let filenameMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i)
  if (filenameMatch && filenameMatch[1]) {
    try {
      // 必须解码 URL 编码
      return decodeURIComponent(filenameMatch[1])
    } catch (e) {
      return filenameMatch[1]
    }
  }

  // 3. 如果没有 filename*，再匹配普通的 filename="xxx" 或 filename=xxx
  // 这里用 [^;]+ 而不是 [^"]+，防止无引号时把后面的分号参数也吃进去
  filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i)
  if (filenameMatch && filenameMatch[1]) {
    try {
      return decodeURIComponent(filenameMatch[1])
    } catch (e) {
      return filenameMatch[1]
    }
  }

  // 4. 都没匹配到，返回默认
  return defaultName
}
