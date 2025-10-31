function main(item) {
    // 获取频道ID参数
    var id = ku9.getQuery(item.url, "id");
    
    // 验证ID参数
    if (!id) {
        return JSON.stringify({ 
            error: "错误：缺少节目ID参数，格式应为：?id=qz1_1200" 
        });
    }
    
    // 生成随机数和时间戳
    var currentTimestamp = Math.floor(Date.now() / 1000);
    var randomNonce = Math.floor(Math.random() * 9000000000) + 1000000000;
    
    // 构建API请求URL
    var apiUrl = 'http://portal.setvn.com:8080/PortalServer-App/new/aaa_aut_aut002?appId=FuJianShengWang&authType=0&cid=20&d=c5d6b4ae6492b1b455e730567112ce5a&hmac=6ce3e31d4d&l=EJbaFsNCT7QZ1ciU7DGwmA%3D%3D&n=' + id + '&nonce=' + randomNonce + '&p=6&plocation=EJbaFsNCT7QZ1ciU7DGwmA%3D%3D&pserialNumber=c5d6b4ae6492b1b455e730567112ce5a&pserverAddress=portal.setvn.com&ptoken=c5d6b4ae6492b1b455e730567112ce5a&puser=freeuser&pversion=0.5.15&sscert=true&t=c5d6b4ae6492b1b455e730567112ce5a&timestamp=' + currentTimestamp + '&u=freeuser&v=2';
    
    // 设置请求头
    var headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'X-FORWARDED-FOR': '127.0.0.1',
        'CLIENT-IP': '127.0.0.1'
    };
    
    // 发送GET请求（设置5秒超时）
    var response = ku9.get(apiUrl, headers);
    
    // 检查API响应
    if (!response) {
        return JSON.stringify({ 
            error: "错误：API未返回数据" 
        });
    }
    
    // 使用正则表达式提取令牌
    var tokenMatch = response.match(/aaa?(.*?)&ip/);
    if (!tokenMatch || !tokenMatch[1]) {
        return JSON.stringify({ 
            error: "无法解析令牌，API响应: " + response.substring(0, 100) + "..." 
        });
    }
    
    // 构建直播URL
    var liveUrl = "http://rdt.setvn.com:8060/live/" + id + ".m3u8?" + tokenMatch[1];
    
    // 返回播放地址
    return JSON.stringify({ 
        url: liveUrl,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
}