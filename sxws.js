function main(item) {
    const url = item.url;
    const id = ku9.getQuery(url, 'id');

    // 频道ID映射到不同提供商的参数
    var dtChannels = {'dtzh': 16, 'dtgg': 8, 'dtsh': 9};
    var fenyangChannels = {'fenyang': 4};
    var shanxiChannels = {
        'sxwt': 'shanxiwt',
        'sxjj': 'shanxijj',
        'sxfz': 'shanxifz',
        'sxys': 'shanxiys',
        'sxhh': 'huanghe',
        'sxws': 'shanxi'
    };
    var yqChannels = {'yqzh': 10, 'yqkj': 11};

    // 处理 dtChannels（大同广播电视台）
    if (dtChannels[id]) {
        const apiUrl = 'https://mapi.dtradio.com.cn/api/v1/channel_detail.php?channel_id=' + dtChannels[id];
        let headers = {
            'User-Agent': 'Mozilla/5.0',
            'Referer': 'https://www.dtradio.com.cn/local/folder25'
        };
        const response = ku9.get(apiUrl, JSON.stringify(headers));
        const regex = /"m3u8":"(.*?)"/;
        const match = response.match(regex);
        const playUrl = match[1].replace(/\\/g, '');
        return JSON.stringify({'url': playUrl});
    }

    // 处理 shanxiChannels（山西频道）
    if (shanxiChannels[id]) {
        const apiUrl = 'http://p.ytelc.com/169l/shanxi/shanxi.php?id=' + shanxiChannels[id];
        const headers = {};
        const response = ku9.get(apiUrl, JSON.stringify(headers));
        const regex = /src="(https:\/\/.+?)"/;
        const match = response.match(regex);
        const playUrl = match[1];
        return JSON.stringify({'url': playUrl});
    }

    // 处理 fenyangChannels（汾阳频道）
    if (fenyangChannels[id]) {
        const apiUrl = 'https://rmtzx.fysrmt.com/api/media/channelDetail?siteId=1&channelId=' + fenyangChannels[id];
        const headers = {};
        const response = ku9.get(apiUrl, JSON.stringify(headers));
        const regex = new RegExp('"channelId":' + fenyangChannels[id] + ',.*?"channelLiveUrl":"(.*?)"', 'i');
        const match = response.match(regex);
        const playUrl = match[1].replace(/\\/g, '');
        return JSON.stringify({'url': playUrl});
    }

    // 处理 yqChannels（阳泉频道）
    if (yqChannels[id]) {
        const apiUrl = 'https://mapi.yqrtv.com/api/v1/channel.php';
        const headers = {};
        const response = ku9.get(apiUrl, JSON.stringify(headers));
        const regex = new RegExp('"id":' + yqChannels[id] + ',.*?"m3u8":"(.*?)"', 'i');
        const match = response.match(regex);
        const playUrl = match[1].replace(/\\/g, '');
        return JSON.stringify({'url': playUrl});
    }
}