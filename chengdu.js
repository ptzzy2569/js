function main(item) {
    // 获取频道ID参数
    var id = ku9.getQuery(item.url, "id") || "xwpd";
    
    // 频道映射表
    var n = {
        'xwpd': 1,   // 成都新闻频道
        'jjpd': 2,   // 成都经济频道
        'shpd': 3,   // 成都生活频道
        'yspd': 45,  // 成都影视频道
        'ggpd': 5,   // 成都公共频道
        'sepd': 6,   // 成都少儿频道
        'rcxf': 15   // 成都蓉城先锋
    };
    
    // 构建请求URL
    var apiUrl = "http://mob.api.cditv.cn/show/192-" + (n[id] || n['xwpd']) + ".html";
    
    // 发送GET请求
    var headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    };
    var response = ku9.get(apiUrl, headers);
    
    // 解析JSON响应
    if (response && ku9.isJsonObject(response)) {
        var obj = JSON.parse(response);
        if (obj && obj.data && obj.data.android_HDlive_url) {
            var m3u8 = obj.data.android_HDlive_url;
            // 将http替换为https
            m3u8 = m3u8.replace('http://', 'https://');
            
            // 返回播放地址
            return JSON.stringify({ 
                url: m3u8,
                headers: headers
            });
        }
    }
    
    // 如果获取失败，返回错误信息
    return JSON.stringify({ 
        error: "无法获取播放地址，频道ID: " + id 
    });
}