function main(item) {
    // 获取频道ID参数，默认为'4'
    var id = ku9.getQuery(item.url, "id") || '4';
    
    // 过滤ID参数，只允许数字，增强安全性
    id = id.replace(/[^0-9]/g, '');
    
    // 生成时间戳和签名
    var tm = Math.floor(Date.now() / 1000);
    var signStr = "f33ba15effa5c10e873bf3842afb46a6&YWFkZDYwMjNkNzMzNzUwZWJjYjE4NWFjZjY3YmQyYzE=&1.0.0&" + tm;
    var sign = ku9.md5(signStr);
    
    // 设置请求头
    var headers = {
        "X-API-KEY": "f33ba15effa5c10e873bf3842afb46a6",
        "X-API-TIMESTAMP": tm.toString(),
        "X-API-VERSION": "1.0.0",
        "X-AUTH-TYPE": "md5",
        "X-API-SIGNATURE": sign,
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    };
    
    // 构建API请求URL
    var apiUrl = "https://www.ptbtv.com/m2o/channel/channel_info.php?channel_id=" + id;
    
    // 发送GET请求
    var response = ku9.get(apiUrl, headers);
    
    // 错误处理
    if (!response) {
        return JSON.stringify({ 
            error: "API请求失败，未返回数据" 
        });
    }
    
    // 检查是否为JSON格式
    if (!ku9.isJsonArray(response)) {
        return JSON.stringify({ 
            error: "API返回数据格式错误，不是有效的JSON数组" 
        });
    }
    
    // 解析JSON数据
    try {
        var jsonData = JSON.parse(response);
        
        // 检查是否包含m3u8地址
        if (!jsonData[0] || !jsonData[0].m3u8) {
            return JSON.stringify({ 
                error: "无法获取播放地址，频道ID: " + id 
            });
        }
        
        var playUrl = jsonData[0].m3u8;
        
        // 返回播放地址
        return JSON.stringify({ 
            url: playUrl,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            }
        });
        
    } catch (e) {
        return JSON.stringify({ 
            error: "JSON解析错误: " + e.toString() 
        });
    }
}