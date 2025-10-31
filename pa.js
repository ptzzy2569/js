// 识别名称main
function main(item) {
    try {
        // 获取地址
        const url = item.url || "";
        
        // 获取参数
        var id = ku9.getQuery(url, "id") || "paxwzh";
        
        // 频道映射
        var ids = {
            "paxwzh": {
                "liveId": "1722331404917192", // 磐安新闻综合
                "sign": "1327864dad3204c22f44fd383944e295"
            },
            "pawhly": {
                "liveId": "1722333472632211", // 磐安文化旅游
                "sign": "860dc6f242c675a6c54b5b54d4762a6c"
            }
        };
        
        // 检查频道是否存在
        if (!ids[id]) {
            var supportedIds = Object.keys(ids).join(", ");
            return { error: "不支持的频道ID: " + id + "，支持的频道有: " + supportedIds };
        }
        
        // 获取直播ID和签名
        var liveId = ids[id]['liveId'];
        var sign = ids[id]['sign'];
        
        // API请求配置
        var apiUrl = "http://www.qukanvideo.com/h5/channel/view/item/AntiTheft/playUrl";
        var body = "source=web&liveId=" + liveId + "&sign=" + sign;
        
        // 发送POST请求
        var res = ku9.request(apiUrl, "POST", {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }, body, true);
        
        // 检查响应
        if (res.code !== 200) {
            return { error: "获取直播流失败，状态码: " + res.code };
        }
        
        if (!ku9.isJsonObject(res.body)) {
            return { error: "API返回非JSON数据: " + res.body.substring(0, 100) + "..." };
        }
        
        // 解析JSON数据
        var data = JSON.parse(res.body);
        var playUrl = "";
        
        // 提取播放URL
        if (data && data.value && data.value.url) {
            playUrl = data.value.url;
        }
        
        // 检查是否获取到有效的URL
        if (!playUrl) {
            return { error: "未找到有效的播放地址，API响应: " + JSON.stringify(data) };
        }
        
        // 返回播放地址
        return {
            url: playUrl,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Referer": "http://www.qukanvideo.com/"
            }
        };
        
    } catch (e) {
        return { error: "脚本执行错误: " + e.message };
    }
}