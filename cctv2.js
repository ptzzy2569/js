function main(item) {
    const url = "https://vdn.cctv.cn/cctvmobileinf/rest/cctv/videoliveUrl/getstream";
    const data = "url=http://liveali-tpsdr.cctv.cn/hls/CCTV28bee868714f04ea2af79947bb9b46fc3H/playlist.m3u8?";
    
    const headers = {
        'Content-Type': 'application/x-www-form-urlencoded'
    };
    
    const res = ku9.request(url, "POST", headers, data);
    
    if (res.body) {
        const json = JSON.parse(res.body);
        const redirectUrl = json.url;
        
        return JSON.stringify({
            url: redirectUrl,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
    } else {
        return JSON.stringify({
            error: true,
            message: 'No response body received'
        });
    }
}