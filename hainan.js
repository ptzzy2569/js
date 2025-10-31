// 识别名称main
function main(item) {
    try {
        // 获取地址
        const url = item.url || "";
        
        // 获取参数
        var id = ku9.getQuery(url, "id") || "hnws";
        
        // 频道映射
        var ids = {
            "hnws": "STHaiNan_channel_lywsgq", // 海南卫视
            "ssws": "STHaiNan_channel_ssws",   // 三沙卫视
            "xwpd": "STHaiNan_channel_xwpd",   // 海南新闻频道
            "wlpd": "wlpd",                    // 海南文旅频道
            "jjpd": "jjpd",                    // 海南自贸频道
            "ggpd": "ggpd",                    // 海南公共频道
            "sepd": "sepd"                     // 海南少儿频道
        };
        
        // 检查频道是否存在
        if (!ids[id]) {
            var supportedIds = Object.keys(ids).join(", ");
            return { error: "不支持的频道ID: " + id + "，支持的频道有: " + supportedIds };
        }
        
        // 获取频道代码
        var channelCode = ids[id];
        
        // API请求URL
        var apiUrl = "http://ps.hnntv.cn/ps/livePlayUrl?appCode=&token=&channelCode=" + channelCode;
        
        // 发送GET请求
        var res = ku9.request(apiUrl, "GET", {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Referer": "http://ps.hnntv.cn/"
        }, null, true);
        
        // 检查响应
        if (res.code !== 200) {
            return { error: "获取直播流失败，状态码: " + res.code };
        }
        
        // 使用正则表达式提取m3u8 URL
        var regex = /"url":"(.*?)"/i;
        var match = res.body.match(regex);
        
        // 检查是否匹配到URL
        if (!match || !match[1]) {
            return { error: "未找到有效的播放地址，API响应: " + res.body.substring(0, 100) + "..." };
        }
        
        var playUrl = match[1];
        
        // 返回播放地址
        return {
            url: playUrl,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Referer": "http://ps.hnntv.cn/"
            }
        };
        
    } catch (e) {
        return { error: "脚本执行错误: " + e.message };
    }
}