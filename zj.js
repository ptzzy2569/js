function main(item) {
        // 设置缓存
            let cacheKey = "tv_cache_zhejiang_ws";
                const cacheExpiry = 2 * 3600 * 1000; // 缓存2小时
                    
                        // 尝试从缓存获取数据
                            const cachedData = ku9.getCache(cacheKey);
                                if (cachedData) {
                                            return JSON.stringify({ url: cachedData });
                                }

                                    // 浙江卫视直播页面URL
                                        var pageUrl = "https://www.cztv.com/liveTV";
                                            
                                                // 获取页面HTML内容
                                                    var html = ku9.get(pageUrl, "");
                                                        
                                                            // 从HTML中提取m3u8播放地址
                                                                var playURL = extractM3U8Url(html);
                                                                    
                                                                        // 如果直接提取失败，尝试其他方法
                                                                            if (!playURL) {
                                                                                        playURL = findM3U8InScript(html);
                                                                            }
                                                                                
                                                                                    if (playURL) {
                                                                                                ku9.setCache(cacheKey, playURL, cacheExpiry);
                                                                                                        return JSON.stringify({ url: playURL });
                                                                                    } else {
                                                                                                return JSON.stringify({ error: "无法获取播放地址" });
                                                                                    }
}

// 方法1: 从HTML中直接提取m3u8链接
function extractM3U8Url(html) {
        // 尝试匹配m3u8链接模式
            var m3u8Pattern = /https:\/\/[^"' ]+\.m3u8[^"' ]*/g;
                var matches = html.match(m3u8Pattern);
                    
                        if (matches && matches.length > 0) {
                                    // 优先选择包含"channel01"或"zhejiang"的链接
                                            for (var i = 0; i < matches.length; i++) {
                                                            if (matches[i].includes('channel01') || matches[i].includes('zhejiang')) {
                                                                                return matches[i];
                                                            }
                                            }
                                                    // 如果没有特定匹配，返回第一个m3u8链接
                                                            return matches[0];
                        }
                            return null;
}

// 方法2: 从JavaScript代码中查找m3u8地址
function findM3U8InScript(html) {
        // 查找script标签
            var scriptPattern = /<script[^>]*>([\s\S]*?)<\/script>/gi;
                var scriptMatch;
                    
                        while ((scriptMatch = scriptPattern.exec(html)) !== null) {
                                    var scriptContent = scriptMatch[1];
                                            
                                                    // 在script内容中查找m3u8链接
                                                            var urlPattern = /(?:src|url|source)\s*[=:]\s*["'](https:\/\/[^"']+\.m3u8[^"']*)["']/i;
                                                                    var urlMatch = scriptContent.match(urlPattern);
                                                                            
                                                                                    if (urlMatch && urlMatch[1]) {
                                                                                                    return urlMatch[1];
                                                                                    }
                                                                                            
                                                                                                    // 尝试查找包含特定关键词的变量
                                                                                                            var varPattern = /(?:var|let|const)\s+(\w+)\s*=\s*["'](https:\/\/[^"']+\.m3u8[^"']*)["']/i;
                                                                                                                    var varMatch = scriptContent.match(varPattern);
                                                                                                                            
                                                                                                                                    if (varMatch && varMatch[2]) {
                                                                                                                                                    return varMatch[2];
                                                                                                                                    }
                        }
                            
                                return null;
}

// 备用方法: 如果上述方法都失败，可以尝试模拟API请求
function getM3U8FromAPI() {
        // 这里可以添加如果直接解析失败时的备用API请求
            // 需要进一步分析浙江卫视的实际API接口
                return null;
}
}
                                                                                                                                    }
                                                                                    }
                        }
}
                                                            }
                                            }
                        }
}
                                                                                    }
                                                                                    }
                                                                            }
                                }
}