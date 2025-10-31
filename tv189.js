function main(item) {
    try {
        const url = item.url || "";
        const id = ku9.getQuery(url, 'id') || 'dfws';
        
        // 频道映射表
        const channelMap = {
            // 卫视
            'dfws': '东方卫视',
            'gdws': '广东卫视',
            'hnws': '河南卫视',
            'hbws': '湖北卫视',
            'jxws': '江西卫视',
            'sxws': '陕西卫视',
            'jlws': '吉林卫视',
            'jjkt': '嘉佳卡通',
            'qhws': '青海卫视',
            'hnws2': '海南卫视',
            'btws': '兵团卫视',
            'xzws': '西藏卫视',
            'xjws': '新疆卫视',
            'dnws': '东南卫视',
            'hxws': '海峡卫视',
            'nxws': '宁夏卫视',
            'gsws': '甘肃卫视',
            'lnws': '辽宁卫视',
            // 轮播
            '24hlb': '24h轮播',
            'cqjc': '传奇剧场',
            'rxjc': '热血剧场',
            'wxyy': '往昔影院',
            'shjc': '生活剧场',
            'gcjz': '国产佳作',
            'syns': '岁月男神',
            'xdts': '心动投送',
            'zjjc': '宅家剧场',
            'hjjd': '怀旧经典',
            'fyt': '放映厅',
            'hsjd': '红色经典',
            'dkmdm': '大咖面对面',
            'zrfxl': '周润发系列',
            // 教育
            'cetv1': 'CETV-1',
            'cetv2': 'CETV-2',
            'cetv4': 'CETV-4',
            // 生活
            'hzsh': '杭州生活'
        };
        
        // 检查频道ID是否支持
        if (!channelMap[id]) {
            const supportedIds = Object.keys(channelMap).join(', ');
            return JSON.stringify({'error': `不支持的频道ID: ${id}，支持的频道有: ${supportedIds}`});
        }
        
        // 获取当前时间（北京时间）
        const now = new Date();
        const timezoneOffset = 8 * 60; // 北京时间 UTC+8
        const beijingTime = new Date(now.getTime() + (timezoneOffset + now.getTimezoneOffset()) * 60000);
        const t = beijingTime.getFullYear().toString() + 
                 (beijingTime.getMonth() + 1).toString().padStart(2, '0') +
                 beijingTime.getDate().toString().padStart(2, '0') +
                 beijingTime.getHours().toString().padStart(2, '0') +
                 beijingTime.getMinutes().toString().padStart(2, '0') +
                 beijingTime.getSeconds().toString().padStart(2, '0');
        
        // 第一步：获取直播列表
        const listUrl = `https://h5.tv189.com/bff/wh/tactic/tvlives?cltts=${t}&`;
        const listParams = `cltts=${t}&`;
        const listKey = md5(listParams);
        const finalListUrl = `https://h5.tv189.com/bff/wh/tactic/tvlives?${listParams}cltkey=${listKey}`;
        
        const listHeaders = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        };
        
        const listResponse = ku9.request(finalListUrl, 'GET', listHeaders, '', true);
        
        if (listResponse.code !== 200) {
            return JSON.stringify({'error': `获取直播列表失败，状态码: ${listResponse.code}`});
        }
        
        let listData;
        try {
            listData = JSON.parse(listResponse.body);
        } catch (e) {
            return JSON.stringify({'error': `解析直播列表数据失败: ${e.message}`});
        }
        
        if (!listData.info) {
            return JSON.stringify({'error': '直播列表数据格式错误'});
        }
        
        // 查找对应的频道
        let contentId = '';
        let found = false;
        const channelName = channelMap[id];
        
        for (const section of listData.info) {
            if (section.data && Array.isArray(section.data)) {
                for (const item of section.data) {
                    if (item.title && item.title.includes(channelName)) {
                        contentId = item.liveId;
                        found = true;
                        break;
                    }
                }
            }
            if (found) break;
        }
        
        if (!found || !contentId) {
            return JSON.stringify({'error': `未找到频道: ${channelName}`});
        }
        
        // 第二步：获取播放地址
        const playParams = `contentId=${contentId}&cltts=${t}&`;
        const playKey = md5(playParams);
        const playUrl = `https://h5.tv189.com/bff/apis/content/authPlayLive?${playParams}cltkey=${playKey}`;
        
        const playResponse = ku9.request(playUrl, 'GET', listHeaders, '', true);
        
        if (playResponse.code !== 200) {
            return JSON.stringify({'error': `获取播放地址失败，状态码: ${playResponse.code}`});
        }
        
        let playData;
        try {
            playData = JSON.parse(playResponse.body);
        } catch (e) {
            return JSON.stringify({'error': `解析播放数据失败: ${e.message}`});
        }
        
        if (!playData.info || !playData.info.playUrl) {
            return JSON.stringify({'error': '未获取到播放地址'});
        }
        
        const playUrlStr = playData.info.playUrl;
        
        // 解析URL参数
        const urlObj = new URL(playUrlStr);
        const params = new URLSearchParams(urlObj.search);
        const sign = params.get('sign');
        const tParam = params.get('t');
        const guid = params.get('guid');
        
        if (!sign || !tParam || !guid) {
            return JSON.stringify({'error': '播放地址参数不完整'});
        }
        
        // 构建最终的播放地址
        const baseUrl = playUrlStr.split('?')[0];
        const finalPlayUrl = `${baseUrl}?sign=${sign}&t=${tParam}&guid=${guid}`;
        
        return JSON.stringify({
            'playUrl': finalPlayUrl,
            'headers': JSON.stringify({
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': 'https://h5.tv189.com/',
                'Origin': 'https://h5.tv189.com'
            })
        });
        
    } catch (e) {
        return JSON.stringify({'error': `脚本执行错误: ${e.message}`});
    }
}

// MD5函数实现
function md5(input) {
    function rotateLeft(lValue, iShiftBits) {
        return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits));
    }
    
    function addUnsigned(lX, lY) {
        const lX8 = (lX & 0x80000000);
        const lY8 = (lY & 0x80000000);
        const lX4 = (lX & 0x40000000);
        const lY4 = (lY & 0x40000000);
        const lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF);
        if (lX4 & lY4) return (lResult ^ 0x80000000 ^ lX8 ^ lY8);
        if (lX4 | lY4) {
            if (lResult & 0x40000000) return (lResult ^ 0xC0000000 ^ lX8 ^ lY8);
            else return (lResult ^ 0x40000000 ^ lX8 ^ lY8);
        } else return (lResult ^ lX8 ^ lY8);
    }
    
    function F(x, y, z) { return (x & y) | ((~x) & z); }
    function G(x, y, z) { return (x & z) | (y & (~z)); }
    function H(x, y, z) { return (x ^ y ^ z); }
    function I(x, y, z) { return (y ^ (x | (~z))); }
    
    function FF(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(F(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    
    function GG(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(G(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    
    function HH(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(H(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    
    function II(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(I(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    
    function convertToWordArray(string) {
        let lWordCount;
        const lMessageLength = string.length;
        const lNumberOfWords_temp1 = lMessageLength + 8;
        const lNumberOfWords_temp2 = (lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
        const lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
        const lWordArray = Array(lNumberOfWords - 1);
        let lBytePosition = 0;
        let lByteCount = 0;
        while (lByteCount < lMessageLength) {
            lWordCount = (lByteCount - (lByteCount % 4)) / 4;
            lBytePosition = (lByteCount % 4) * 8;
            lWordArray[lWordCount] = (lWordArray[lWordCount] | (string.charCodeAt(lByteCount) << lBytePosition));
            lByteCount++;
        }
        lWordCount = (lByteCount - (lByteCount % 4)) / 4;
        lBytePosition = (lByteCount % 4) * 8;
        lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80 << lBytePosition);
        lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
        lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
        return lWordArray;
    }
    
    function wordToHex(lValue) {
        let WordToHexValue = "", WordToHexValue_temp = "", lByte, lCount;
        for (lCount = 0; lCount <= 3; lCount++) {
            lByte = (lValue >>> (lCount * 8)) & 255;
            WordToHexValue_temp = "0" + lByte.toString(16);
            WordToHexValue = WordToHexValue + WordToHexValue_temp.substr(WordToHexValue_temp.length - 2, 2);
        }
        return WordToHexValue;
    }
    
    let x = [];
    let k, AA, BB, CC, DD, a, b, c, d;
    const S11 = 7, S12 = 12, S13 = 17, S14 = 22;
    const S21 = 5, S22 = 9, S23 = 14, S24 = 20;
    const S31 = 4, S32 = 11, S33 = 16, S34 = 23;
    const S41 = 6, S42 = 10, S43 = 15, S44 = 21;
    
    x = convertToWordArray(input);
    
    a = 0x67452301; b = 0xEFCDAB89; c = 0x98BADCFE; d = 0x10325476;
    
    for (k = 0; k < x.length; k += 16) {
        AA = a; BB = b; CC = c; DD = d;
        a = FF(a, b, c, d, x[k + 0], S11, 0xD76AA478);
        d = FF(d, a, b, c, x[k + 1], S12, 0xE8C7B756);
        c = FF(c, d, a, b, x[k + 2], S13, 0x242070DB);
        b = FF(b, c, d, a, x[k + 3], S14, 0xC1BDCEEE);
        a = FF(a, b, c, d, x[k + 4], S11, 0xF57C0FAF);
        d = FF(d, a, b, c, x[k + 5], S12, 0x4787C62A);
        c = FF(c, d, a, b, x[k + 6], S13, 0xA8304613);
        b = FF(b, c, d, a, x[k + 7], S14, 0xFD469501);
        a = FF(a, b, c, d, x[k + 8], S11, 0x698098D8);
        d = FF(d, a, b, c, x[k + 9], S12, 0x8B44F7AF);
        c = FF(c, d, a, b, x[k + 10], S13, 0xFFFF5BB1);
        b = FF(b, c, d, a, x[k + 11], S14, 0x895CD7BE);
        a = FF(a, b, c, d, x[k + 12], S11, 0x6B901122);
        d = FF(d, a, b, c, x[k + 13], S12, 0xFD987193);
        c = FF(c, d, a, b, x[k + 14], S13, 0xA679438E);
        b = FF(b, c, d, a, x[k + 15], S14, 0x49B40821);
        a = GG(a, b, c, d, x[k + 1], S21, 0xF61E2562);
        d = GG(d, a, b, c, x[k + 6], S22, 0xC040B340);
        c = GG(c, d, a, b, x[k + 11], S23, 0x265E5A51);
        b = GG(b, c, d, a, x[k + 0], S24, 0xE9B6C7AA);
        a = GG(a, b, c, d, x[k + 5], S21, 0xD62F105D);
        d = GG(d, a, b, c, x[k + 10], S22, 0x2441453);
        c = GG(c, d, a, b, x[k + 15], S23, 0xD8A1E681);
        b = GG(b, c, d, a, x[k + 4], S24, 0xE7D3FBC8);
        a = GG(a, b, c, d, x[k + 9], S21, 0x21E1CDE6);
        d = GG(d, a, b, c, x[k + 14], S22, 0xC33707D6);
        c = GG(c, d, a, b, x[k + 3], S23, 0xF4D50D87);
        b = GG(b, c, d, a, x[k + 8], S24, 0x455A14ED);
        a = GG(a, b, c, d, x[k + 13], S21, 0xA9E3E905);
        d = GG(d, a, b, c, x[k + 2], S22, 0xFCEFA3F8);
        c = GG(c, d, a, b, x[k + 7], S23, 0x676F02D9);
        b = GG(b, c, d, a, x[k + 12], S24, 0x8D2A4C8A);
        a = HH(a, b, c, d, x[k + 5], S31, 0xFFFA3942);
        d = HH(d, a, b, c, x[k + 8], S32, 0x8771F681);
        c = HH(c, d, a, b, x[k + 11], S33, 0x6D9D6122);
        b = HH(b, c, d, a, x[k + 14], S34, 0xFDE5380C);
        a = HH(a, b, c, d, x[k + 1], S31, 0xA4BEEA44);
        d = HH(d, a, b, c, x[k + 4], S32, 0x4BDECFA9);
        c = HH(c, d, a, b, x[k + 7], S33, 0xF6BB4B60);
        b = HH(b, c, d, a, x[k + 10], S34, 0xBEBFBC70);
        a = HH(a, b, c, d, x[k + 13], S31, 0x289B7EC6);
        d = HH(d, a, b, c, x[k + 0], S32, 0xEAA127FA);
        c = HH(c, d, a, b, x[k + 3], S33, 0xD4EF3085);
        b = HH(b, c, d, a, x[k + 6], S34, 0x4881D05);
        a = HH(a, b, c, d, x[k + 9], S31, 0xD9D4D039);
        d = HH(d, a, b, c, x[k + 12], S32, 0xE6DB99E5);
        c = HH(c, d, a, b, x[k + 15], S33, 0x1FA27CF8);
        b = HH(b, c, d, a, x[k + 2], S34, 0xC4AC5665);
        a = II(a, b, c, d, x[k + 0], S41, 0xF4292244);
        d = II(d, a, b, c, x[k + 7], S42, 0x432AFF97);
        c = II(c, d, a, b, x[k + 14], S43, 0xAB9423A7);
        b = II(b, c, d, a, x[k + 5], S44, 0xFC93A039);
        a = II(a, b, c, d, x[k + 12], S41, 0x655B59C3);
        d = II(d, a, b, c, x[k + 3], S42, 0x8F0CCC92);
        c = II(c, d, a, b, x[k + 10], S43, 0xFFEFF47D);
        b = II(b, c, d, a, x[k + 1], S44, 0x85845DD1);
        a = II(a, b, c, d, x[k + 8], S41, 0x6FA87E4F);
        d = II(d, a, b, c, x[k + 15], S42, 0xFE2CE6E0);
        c = II(c, d, a, b, x[k + 6], S43, 0xA3014314);
        b = II(b, c, d, a, x[k + 13], S44, 0x4E0811A1);
        a = II(a, b, c, d, x[k + 4], S41, 0xF7537E82);
        d = II(d, a, b, c, x[k + 11], S42, 0xBD3AF235);
        c = II(c, d, a, b, x[k + 2], S43, 0x2AD7D2BB);
        b = II(b, c, d, a, x[k + 9], S44, 0xEB86D391);
        a = addUnsigned(a, AA);
        b = addUnsigned(b, BB);
        c = addUnsigned(c, CC);
        d = addUnsigned(d, DD);
    }
    
    const temp = wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d);
    return temp.toLowerCase();
}