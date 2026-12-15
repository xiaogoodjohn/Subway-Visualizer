const EXACT_HOST_LABELS: ReadonlyArray<[string, string]> = [
  ['mp.weixin.qq.com', '微信公众号'],
  ['tieba.baidu.com', '百度贴吧'],
  ['zdb.beijing.gov.cn', '北京市重大项目办'],
  ['jtys.tj.gov.cn', '天津市交通运输委'],
  ['zfcxjs.tj.gov.cn', '天津市住建委'],
  ['fzgg.tj.gov.cn', '天津市发改委'],
  ['ga.tj.gov.cn', '天津市公安局'],
  ['jinwanbaoepaper.enorth.com.cn', '今晚报'],
  ['epaper.tianjinwe.com', '天津日报'],
  ['baike.baidu.com', '百度百科'],
  ['zh.wikipedia.org', '维基百科'],
];

const SUFFIX_HOST_LABELS: ReadonlyArray<[string, string]> = [
  ['news.cn', '新华网'],
  ['xinhuanet.com', '新华网'],
  ['people.com.cn', '人民网'],
  ['sasac.gov.cn', '国务院国资委'],
  ['teda.gov.cn', '天津经开区'],
  ['tjftz.gov.cn', '天津港保税区'],
  ['tj.gov.cn', '天津政务网'],
  ['beijing.gov.cn', '首都之窗'],
  ['bjchy.gov.cn', '朝阳区政府'],
  ['xiongan.gov.cn', '中国雄安官网'],
  ['gov.cn', '政府官网'],
  ['tjgdjt.com', '天津轨道交通'],
  ['tianjinwe.com', '天津日报'],
  ['enorth.com.cn', '北方网'],
  ['tjyun.com', '津云'],
  ['bjnews.com.cn', '新京报'],
  ['jiemian.com', '界面新闻'],
  ['cctv.com', '央视网'],
  ['crecg.com', '中国中铁'],
  ['chinametro.net', '中国城市轨道交通网'],
  ['36kr.com', '36氪'],
  ['ditiee.com', '地铁e族'],
  ['bendibao.com', '本地宝'],
  ['chinanews.com.cn', '中新网'],
  ['cnr.cn', '央广网'],
  ['chinadaily.com.cn', '中国日报网'],
  ['thepaper.cn', '澎湃新闻'],
  ['chnrailway.com', '中华铁道网'],
  ['seetao.com', '见道网'],
  ['stdaily.com', '科技日报'],
  ['bjd.com.cn', '京报网'],
  ['ifeng.com', '凤凰网'],
  ['sohu.com', '搜狐新闻'],
  ['sina.com.cn', '新浪新闻'],
  ['sina.cn', '新浪新闻'],
  ['qq.com', '腾讯新闻'],
  ['163.com', '网易新闻'],
  ['douyin.com', '抖音'],
  ['xiaohongshu.com', '小红书'],
  ['xhslink.com', '小红书'],
];

function matchesHost(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

export function milestoneSourceLabel(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
    const hostname = url.hostname.toLowerCase();

    for (const [exactHost, label] of EXACT_HOST_LABELS) {
      if (hostname === exactHost) return label;
    }
    for (const [domain, label] of SUFFIX_HOST_LABELS) {
      if (matchesHost(hostname, domain)) return label;
    }
    return '新闻来源';
  } catch {
    return undefined;
  }
}
