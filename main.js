// ==========================================
// 1. 基础配置与工具函数
// ==========================================
function updateDate() {
    const now = new Date();
    document.getElementById('currentDate').textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
}

function getCurrentSeason() {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return "春季";
    if (month >= 6 && month <= 8) return "夏季";
    if (month >= 9 && month <= 11) return "秋季";
    return "冬季";
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function fetchWithTimeout(url, options = {}, timeout = 10000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

// ==========================================
// 2. 核心数据字典：降维匹配、当季景点、美食配置
// ==========================================
const yunnanConfig = [
    { geoNames: ["昆明市", "昆明"], queryAdcode: "530100", standardName: "昆明市", shortName: "昆明", center: [25.0389, 102.7183] },
    { geoNames: ["曲靖市", "曲靖"], queryAdcode: "530302", standardName: "曲靖市", shortName: "曲靖", center: [25.5984, 103.7918] },
    { geoNames: ["玉溪市", "玉溪"], queryAdcode: "530402", standardName: "玉溪市", shortName: "玉溪", center: [24.3522, 102.5487] },
    { geoNames: ["保山市", "保山"], queryAdcode: "530502", standardName: "保山市", shortName: "保山", center: [25.1167, 99.1333] },
    { geoNames: ["昭通市", "昭通"], queryAdcode: "530602", standardName: "昭通市", shortName: "昭通", center: [27.3372, 103.7228] },
    { geoNames: ["丽江市", "丽江"], queryAdcode: "530702", standardName: "丽江市", shortName: "丽江", center: [26.8679, 100.2202] },
    { geoNames: ["普洱市", "普洱"], queryAdcode: "530802", standardName: "普洱市", shortName: "普洱", center: [22.7974, 100.9736] },
    { geoNames: ["临沧市", "临沧"], queryAdcode: "530902", standardName: "临沧市", shortName: "临沧", center: [23.8766, 100.0998] },
    { geoNames: ["楚雄州", "楚雄彝族自治州", "楚雄"], queryAdcode: "532301", standardName: "楚雄彝族自治州", shortName: "楚雄州", center: [25.0208, 101.5300] },
    { geoNames: ["红河州", "红河哈尼族彝族自治州", "红河"], queryAdcode: "532502", standardName: "红河哈尼族彝族自治州", shortName: "红河州", center: [23.3789, 103.1939] },
    { geoNames: ["文山州", "文山壮族苗族自治州", "文山"], queryAdcode: "532601", standardName: "文山壮族苗族自治州", shortName: "文山州", center: [23.3901, 104.2482] },
    { geoNames: ["西双版纳", "西双版纳州", "西双版纳傣族自治州"], queryAdcode: "532801", standardName: "西双版纳傣族自治州", shortName: "西双版纳", center: [22.0085, 100.8133] },
    { geoNames: ["大理州", "大理白族自治州", "大理"], queryAdcode: "532901", standardName: "大理白族自治州", shortName: "大理州", center: [25.6977, 100.1996] },
    { geoNames: ["德宏州", "德宏傣族景颇族自治州", "德宏"], queryAdcode: "533103", standardName: "德宏傣族景颇族自治州", shortName: "德宏州", center: [24.4432, 97.9500] },
    { geoNames: ["怒江州", "怒江傈僳族自治州", "怒江"], queryAdcode: "533301", standardName: "怒江傈僳族自治州", shortName: "怒江州", center: [26.9402, 98.7855] },
    { geoNames: ["迪庆州", "迪庆藏族自治州", "迪庆"], queryAdcode: "533401", standardName: "迪庆藏族自治州", shortName: "迪庆州", center: [27.8373, 99.7078] }
];

const reviewData = {
    "昆明市": [
        { user: "旅行者小张", rating: 5, text: "翠湖公园的海鸥太美了！冬天去超震撼，强烈推荐！", time: "2026-03-15" },
        { user: "美食猎人", rating: 4, text: "过桥米线一定要去建新园，汤底鲜得掉眉毛，建新园比桥香园正宗", time: "2026-02-20" },
        { user: "背包客老王", rating: 2, text: "避雷：石林风景区旺季人太多了，排队两小时看石头十分钟，建议淡季去", time: "2026-04-01" },
        { user: "花花", rating: 5, text: "斗南花市的鲜花便宜到哭！10块钱买了一大束玫瑰", time: "2026-01-10" },
        { user: "吃货阿明", rating: 3, text: "南屏街小吃品种多但价格偏高，不如去篆新农贸市场吃地道", time: "2026-03-28" }
    ],
    "大理白族自治州": [
        { user: "骑行达人", rating: 5, text: "洱海骑行一生推！环海西路风景绝美，租个电动车慢慢逛", time: "2026-04-05" },
        { user: "文艺青年", rating: 4, text: "大理古城晚上的酒吧很有氛围，推荐洋人街附近的民谣酒吧", time: "2026-03-12" },
        { user: "避坑指南", rating: 1, text: "千万不要在古城里买银饰！贵且假，去喜洲买手工银饰便宜又好看", time: "2026-02-18" },
        { user: "吃货小美", rating: 5, text: "喜洲粑粑必须吃！酥脆香甜，还有喜洲的凉鸡米线也是一绝", time: "2026-04-20" }
    ],
    "丽江市": [
        { user: "雪山控", rating: 5, text: "玉龙雪山蓝月谷太美了，水是Tiffany蓝的，拍照不用滤镜", time: "2026-03-22" },
        { user: "务实派", rating: 2, text: "避雷：丽江古城太商业化了，全是义乌小商品，想体验原生态的去白沙古镇", time: "2026-01-30" },
        { user: "吃货达人", rating: 4, text: "腊排骨火锅一定要去象山市场那家老店，比古城里便宜一半还好吃", time: "2026-04-15" },
        { user: "徒步爱好者", rating: 5, text: "虎跳峡徒步路线世界级！两天一夜刚刚好，中途客栈的阳台看星星太浪漫了", time: "2026-03-08" }
    ],
    "西双版纳傣族自治州": [
        { user: "热带控", rating: 5, text: "中科院植物园超级震撼！各种奇花异草，导游讲解也很专业", time: "2026-04-10" },
        { user: "夜生活达人", rating: 5, text: "星光夜市氛围绝了！傣味烧烤配老挝啤酒，人间值得", time: "2026-03-25" },
        { user: "省钱攻略", rating: 3, text: "告庄景区内的酒店太贵，住市区便宜一半，打车去告庄也就十几块", time: "2026-02-05" },
        { user: "野趣玩家", rating: 4, text: "野象谷运气好能看到野象，建议早上去，中午太热大象都躲起来了", time: "2026-04-18" }
    ],
    "迪庆藏族自治州": [
        { user: "追光者", rating: 5, text: "梅里雪山日照金山！早上六点起床值得，看到的那一刻感动哭了", time: "2026-03-10" },
        { user: "高原老手", rating: 3, text: "香格里拉海拔高注意高反，建议先在丽江适应两天再上来", time: "2026-02-28" },
        { user: "文化控", rating: 5, text: "松赞林寺被称为小布达拉宫，早上去人少，阳光照在金顶上很美", time: "2026-04-02" }
    ],
    "红河哈尼族彝族自治州": [
        { user: "摄影发烧友", rating: 5, text: "元阳梯田灌水期绝了！多依树日出和坝达日落是此生必看", time: "2026-02-15" },
        { user: "吃货日记", rating: 5, text: "建水烧豆腐蘸水是灵魂！还有建水紫陶街的夜市超好逛", time: "2026-03-20" },
        { user: "古迹迷", rating: 4, text: "建水古城的朱家花园值得看，清代滇南富豪的宅子，雕梁画栋", time: "2026-04-08" }
    ],
    "普洱市": [
        { user: "茶文化迷", rating: 5, text: "景迈山古茶林世界遗产级别！空气里都是茶香，云海日出绝美", time: "2026-03-18" },
        { user: "自然控", rating: 4, text: "普洱国家公园可以近距离接触小熊猫，超可爱！适合亲子游", time: "2026-04-12" }
    ],
    "保山市": [
        { user: "温泉达人", rating: 5, text: "腾冲热海泡温泉太舒服了！大滚锅煮鸡蛋也很有意思", time: "2026-01-25" },
        { user: "古镇控", rating: 5, text: "和顺古镇比大理丽江都安静，图书馆一定要去看看，百年老建筑", time: "2026-03-15" },
        { user: "银杏粉丝", rating: 4, text: "固东银杏村秋天去简直童话世界！但旺季住宿翻三倍，建议错峰", time: "2026-02-10" }
    ],
    "曲靖市": [
        { user: "花海控", rating: 5, text: "罗平油菜花海二月最美！金鸡峰丛看日出，螺丝田看日落", time: "2026-02-20" },
        { user: "吃货探索", rating: 4, text: "沾益辣子鸡名不虚传，又香又辣，配米饭能炫三碗", time: "2026-03-05" }
    ],
    "玉溪市": [
        { user: "湖边人", rating: 5, text: "抚仙湖水质全国第一！清澈见底，夏天游泳潜水太爽了", time: "2026-04-15" },
        { user: "本地通", rating: 4, text: "铜锅鱼一定要吃抚仙湖边上的，现捞现煮，鱼肉是甜的", time: "2026-03-22" }
    ],
    "楚雄彝族自治州": [
        { user: "菌子猎人", rating: 5, text: "雨季来楚雄吃菌子火锅！牛肝菌、鸡枞、松茸，鲜到爆", time: "2026-07-15" },
        { user: "恐龙迷", rating: 4, text: "世界恐龙谷适合带孩子去，化石是真的，小朋友超喜欢", time: "2026-04-10" }
    ]
};

function getCityReviewKey(standardName) {
    for (const key of Object.keys(reviewData)) {
        if (standardName.includes(key) || key.includes(standardName)) return key;
    }
    return null;
}

function showReviews(cityName) {
    const reviewCityName = document.getElementById('reviewCityName');
    const reviewList = document.getElementById('reviewList');
    const key = getCityReviewKey(cityName);

    if (!key || !reviewData[key]) {
        reviewCityName.textContent = '📍 ' + cityName + ' — 暂无评论';
        reviewList.innerHTML = '<p style="font-size:13px; color:#6b7280; text-align:center; padding:20px;">该地区暂无评论，快来写第一条吧！</p>';
        return;
    }

    const reviews = reviewData[key];
    reviewCityName.textContent = '📍 ' + key + ' — 游客评价';

    reviewList.innerHTML = reviews.map(r => {
        const stars = '⭐'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
        let tagColor = '#10b981';
        let tagText = '推荐';
        if (r.rating <= 2) { tagColor = '#ef4444'; tagText = '避雷'; }
        else if (r.rating === 3) { tagColor = '#f59e0b'; tagText = '一般'; }

        return `
            <div class="review-item">
                <div class="review-header">
                    <span class="review-user">👤 ${r.user}</span>
                    <span class="review-tag" style="background: ${tagColor};">${tagText}</span>
                </div>
                <div class="review-stars">${stars}</div>
                <div class="review-text">${r.text}</div>
                <div class="review-time">${r.time}</div>
            </div>
        `;
    }).join('');
}

let weatherData = {};
let geoJsonLayer = null;
let isothermLayer = null;
let isothermEnabled = false;
let isothermOpacity = 0.7;
let currentMapType = 'standard';
let routeLayers = [];
let cityLabelsLayer = null;
let cityCenters = {};

let tempStartMarker = null;
let tempEndMarker = null;

let forecastCache = {}; 
const CACHE_DURATION = 10 * 60 * 1000; 

// ==========================================
// 3. AI 穿搭建议请求
// ==========================================
async function getAIOutfit(city, weather, temp) {
    const outfitContent = document.getElementById('aiOutfitContent');
    outfitContent.innerHTML = `<div style="text-align:center; padding:15px; color:#3b82f6;">⏳ 正在获取 AI 穿搭建议...</div>`;
    
    try {
        const apiKey = config.qwenApiKey;
        
        if (!apiKey) {
            outfitContent.innerHTML = `<p style="color:#ef4444;">未配置 API Key</p>`;
            return;
        }
        
        const headers = {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
        };
        
        const payload = {
            "model": "qwen-plus",
            "messages": [
                {"role": "system", "content": "你是一个专业的旅游穿搭专家。"},
                {"role": "user", "content": `城市：${city}，天气：${weather}，气温：${temp}℃。请简短地给出男女穿搭建议（50字内）。`}
            ]
        };

        const response = await fetchWithTimeout(
            "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
            {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(payload)
            },
            15000
        );
        
        const res_json = await response.json();
        
        if (res_json.choices && res_json.choices.length > 0) {
            const reply_text = res_json.choices[0].message.content;
            const formattedText = reply_text.replace(/\n/g, '<br>');
            outfitContent.innerHTML = `<div class="ai-bubble"><span class="ai-tag">✨ AI 穿搭建议：</span>${formattedText}</div>`;
        } else {
            const errorMsg = res_json.error?.message || 'API返回异常';
            throw new Error(errorMsg);
        }
    } catch (err) {
        console.error('AI穿搭建议获取失败:', err);
        outfitContent.innerHTML = `<p style="color:#ef4444;">获取穿搭建议失败，请稍后重试。</p>`;
    }
}

// ==========================================
// 4. 数据获取与面板更新逻辑
// ==========================================
async function fetchAllWeather() {
    const apiKey = config.amapApiKey;
    let alertMessages = [];
    
    async function fetchWithRetry(adcode, standardName, maxRetries = 3) {
        for (let i = 0; i < maxRetries; i++) {
            try {
                const res = await fetchWithTimeout(`https://restapi.amap.com/v3/weather/weatherInfo?key=${apiKey}&city=${adcode}&extensions=base`);
                const data = await res.json();
                if (data.status === '1' && data.lives.length > 0) {
                    return data.lives[0]; 
                } else {
                    throw new Error("接口返回状态异常");
                }
            } catch (err) {
                console.warn(`[${standardName}] 第 ${i + 1} 次请求失败，正在准备重试...`);
                if (i < maxRetries - 1) await sleep(500);
            }
        }
        console.error(`[${standardName}] 连续 ${maxRetries} 次请求彻底失败。`);
        return null; 
    }

    for (const item of yunnanConfig) {
        await sleep(100);
        const w = await fetchWithRetry(item.queryAdcode, item.standardName);
        if (w) {
            weatherData[item.standardName] = {
                adcode: item.queryAdcode, 
                standardName: item.standardName,
                temp: w.temperature,
                text: w.weather,
                humidity: w.humidity,
                windDir: w.winddirection,
                windScale: w.windpower
            };
            const alertKeywords = ["大雨", "暴雨", "阵雨", "雷", "大风", "冰雹", "雪"];
            if (alertKeywords.some(key => w.weather.includes(key))) {
                alertMessages.push(`【${item.standardName}】${w.weather}`);
            }
        }
    }
    
    if (alertMessages.length > 0) {
        document.getElementById('alertBar').style.display = 'flex';
        document.getElementById('alertText').innerText = alertMessages.join(" ｜ ") + "，请注意防范！";
    }
}

function getSafeWeatherData(geoName) {
    const shortName = geoName.replace(/(市|州|自治州|地区|傣族|景颇族|傈僳族|藏族|白族|壮族|苗族|哈尼族|彝族)/g, '');
    const configItem = yunnanConfig.find(item => item.geoNames.some(n => n.includes(shortName)));
    if (!configItem) return null;
    
    return weatherData[configItem.standardName] || null;
}

function updateForecast(adcode) {
    const container = document.getElementById('forecastContainer');
    container.innerHTML = '<p style="font-size:12px;opacity:0.8;">加载预报中...</p>';
    
    const cached = forecastCache[adcode];
    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
        renderForecast(cached.forecasts, adcode);
        return;
    }
    
    fetchWithTimeout(`https://restapi.amap.com/v3/weather/weatherInfo?key=${config.amapApiKey}&city=${adcode}&extensions=all`)
        .then(res => res.json())
        .then(data => {
            if (data.status === '1' && data.forecasts.length > 0) {
                const casts = data.forecasts[0].casts;
                forecastCache[adcode] = {
                    forecasts: casts,
                    timestamp: Date.now()
                };
                renderForecast(casts, adcode);
            } else {
                container.innerHTML = '<p style="font-size:12px;opacity:0.8;">暂无预报数据</p>';
            }
        })
        .catch(err => {
            console.error('获取预报失败', err);
            container.innerHTML = '<p style="font-size:12px;color:#ef4444;">预报加载失败</p>';
        });
}

function renderForecast(casts, adcode) {
    const container = document.getElementById('forecastContainer');
    container.innerHTML = '';
    document.getElementById('tempRangeDisplay').textContent = `今日气温：${casts[0].nighttemp}℃ ~ ${casts[0].daytemp}℃`;
    
    const chartHtml = createForecastChart(casts);
    container.innerHTML = chartHtml;
}

function createForecastChart(casts) {
    if (!casts || casts.length === 0) return '<p style="font-size:12px;opacity:0.8;">暂无预报数据</p>';
    
    const dayTemps = casts.map(c => parseInt(c.daytemp));
    const nightTemps = casts.map(c => parseInt(c.nighttemp));
    const allTemps = [...dayTemps, ...nightTemps];
    const minTemp = Math.min(...allTemps) - 2;
    const maxTemp = Math.max(...allTemps) + 2;
    const range = maxTemp - minTemp || 1;
    
    const width = 320;
    const height = 100;
    const padding = { top: 15, right: 10, bottom: 25, left: 10 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    const dayPoints = casts.map((c, i) => {
        const x = padding.left + (i / (casts.length - 1 || 1)) * chartWidth;
        const y = padding.top + chartHeight - ((parseInt(c.daytemp) - minTemp) / range) * chartHeight;
        return { x, y };
    });
    
    const nightPoints = casts.map((c, i) => {
        const x = padding.left + (i / (casts.length - 1 || 1)) * chartWidth;
        const y = padding.top + chartHeight - ((parseInt(c.nighttemp) - minTemp) / range) * chartHeight;
        return { x, y };
    });
    
    const dayLinePath = dayPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    const nightLinePath = nightPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    
    const labels = casts.map((c, i) => {
        const x = padding.left + (i / (casts.length - 1 || 1)) * chartWidth;
        const date = c.date.split('-').slice(1).join('/');
        const weatherIcon = c.dayweather.includes('晴') ? '☀️' : c.dayweather.includes('雨') ? '🌧️' : '☁️';
        return `
            <text x="${x}" y="${height - 5}" text-anchor="middle" font-size="9" fill="#6b7280">${date}</text>
            <text x="${x}" y="${height + 8}" text-anchor="middle" font-size="10">${weatherIcon}</text>
        `;
    }).join('');
    
    const tempLabels = casts.map((c, i) => {
        const x = padding.left + (i / (casts.length - 1 || 1)) * chartWidth;
        return `
            <text x="${x}" y="${dayPoints[i].y - 8}" text-anchor="middle" font-size="8" fill="#ef4444" font-weight="bold">${c.daytemp}°</text>
            <text x="${x}" y="${nightPoints[i].y + 12}" text-anchor="middle" font-size="8" fill="#3b82f6" font-weight="bold">${c.nighttemp}°</text>
        `;
    }).join('');
    
    return `
        <div style="margin-bottom: 10px;">
            <div style="display: flex; justify-content: center; gap: 15px; margin-bottom: 5px; font-size: 11px;">
                <span style="color: #ef4444;">● 白天温度</span>
                <span style="color: #3b82f6;">● 夜间温度</span>
            </div>
            <svg width="${width}" height="${height + 15}" style="display: block;">
                <defs>
                    <linearGradient id="dayTempGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color:#ef4444;stop-opacity:0.2"/>
                        <stop offset="100%" style="stop-color:#ef4444;stop-opacity:0"/>
                    </linearGradient>
                    <linearGradient id="nightTempGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:0.2"/>
                        <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:0"/>
                    </linearGradient>
                </defs>
                <path d="${dayLinePath} L${width - padding.right},${height - padding.bottom} L${padding.left},${height - padding.bottom} Z" fill="url(#dayTempGradient)"/>
                <path d="${nightLinePath} L${width - padding.right},${height - padding.bottom} L${padding.left},${height - padding.bottom} Z" fill="url(#nightTempGradient)"/>
                <path d="${dayLinePath}" fill="none" stroke="#ef4444" stroke-width="2.5"/>
                <path d="${nightLinePath}" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
                ${dayPoints.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#ef4444" stroke="white" stroke-width="1"/>`).join('')}
                ${nightPoints.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#3b82f6" stroke="white" stroke-width="1"/>`).join('')}
                ${labels}
                ${tempLabels}
            </svg>
        </div>
        <div style="display: flex; overflow-x: auto; gap: 8px; padding-bottom: 5px;">
            ${casts.map(f => {
                const dateShort = f.date.split('-').slice(1).join('/');
                const weatherIcon = f.dayweather.includes('晴') ? '☀️' : f.dayweather.includes('雨') ? '🌧️' : '☁️';
                return `
                <div class="forecast-card">
                    <div style="opacity:0.8; font-size: 11px;">${dateShort}</div>
                    <div style="font-size: 16px; margin: 5px 0;">${weatherIcon}</div>
                    <div style="font-weight:bold; font-size:11px;">${f.dayweather}</div>
                    <div style="font-size:11px; margin-top:4px;">${f.nighttemp}~${f.daytemp}℃</div>
                </div>
            `}).join('')}
        </div>
    `;
}

function updateLegend() {
}

let showWeatherChartBtn = document.getElementById('showWeatherChartBtn');
if (showWeatherChartBtn) {
    showWeatherChartBtn.addEventListener('click', function() {
        if (routeWeatherData.length === 0) {
            alert('请先规划路线并获取路径天气数据');
            return;
        }
        
        const routeOptions = document.getElementById('routeOptions');
        const chartHtml = createWeatherChart(routeWeatherData);
        
        if (routeOptions && chartHtml) {
            const existingChart = routeOptions.querySelector('.weather-chart-container');
            if (existingChart) {
                existingChart.innerHTML = chartHtml;
            } else {
                const chartContainer = document.createElement('div');
                chartContainer.className = 'weather-chart-container';
                chartContainer.innerHTML = chartHtml;
                routeOptions.appendChild(chartContainer);
            }
        }
    });
}

function updateMainPanel(standardName, w) {
    document.getElementById('cityNameDisplay').textContent = standardName;
    document.getElementById('currentTempDisplay').textContent = `${w.temp}℃`;
    
    const icon = document.getElementById('weatherIconDisplay');
    if (w.text.includes('晴')) icon.textContent = '☀️';
    else if (w.text.includes('云')) icon.textContent = '☁️';
    else if (w.text.includes('雨')) icon.textContent = '🌧️';
    else if (w.text.includes('雪')) icon.textContent = '❄️';
    else icon.textContent = '🌤️';
    
    document.getElementById('humidity').textContent = w.humidity || '--';
    document.getElementById('windSpeed').textContent = w.windScale || '--';
    document.getElementById('windDir').textContent = (w.windDir || '--').includes('风') ? w.windDir : w.windDir + '风';
    
    if (w.adcode) {
        updateForecast(w.adcode);
    } else {
        const container = document.getElementById('forecastContainer');
        container.innerHTML = '<p style="font-size:12px;opacity:0.8;">该区域暂无预报数据</p>';
    }
    
    getAIOutfit(standardName, w.text, w.temp);
    
}

// ==========================================
// 5. 地图初始化与渲染交互
// ==========================================
const leafletMap = L.map('map', { center: [25.0, 102.7], zoom: 7, minZoom: 6, maxZoom: 18, zoomControl: true, attributionControl: false });
L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}', { subdomains: ['1', '2', '3', '4'] }).addTo(leafletMap);

window.changeMapLayer = function(type) {
    currentMapType = type;
    const url = type === 'standard' 
        ? 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}'
        : 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}';
    
    leafletMap.eachLayer(l => { if(l._url) leafletMap.removeLayer(l); });
    L.tileLayer(url, { subdomains: ['1', '2', '3', '4'] }).addTo(leafletMap);
    
    if (geoJsonLayer) {
        geoJsonLayer.eachLayer(layer => {
            const w = getSafeWeatherData(layer.feature.properties.name);
            layer.setStyle(getFeatureStyle(w ? w.temp : 20, false));
            layer.bringToBack();
        });
    }
    
    if (cityLabelsLayer) {
        leafletMap.addLayer(cityLabelsLayer);
    }
};

leafletMap.on('zoomend', function() {
    updateCityLabelsSize();
    // 缩放超过阈值后关闭城市天气弹窗，避免在高倍率下遮挡 POI 等元素
    const CITY_POPUP_MAX_ZOOM = 10;
    if (leafletMap.getZoom() > CITY_POPUP_MAX_ZOOM) {
        leafletMap.closePopup();
    }
});

document.getElementById('cityLabelsToggle').addEventListener('change', function() {
    cityLabelsEnabled = this.checked;
    saveCityLabelsState();
    createCityLabels();
});

function getColorByTemperature(temp) {
    const t = parseInt(temp);
    if (isNaN(t)) return '#60a5fa'; 
    if (t > 30) return '#ef4444'; 
    if (t > 25) return '#f97316'; 
    if (t > 18) return '#fcd34d'; 
    if (t > 10) return '#60a5fa'; 
    return '#93c5fd';
}

function getFeatureStyle(temp, isHover = false) {
    // ★ 温度填色关闭时，只显示边界
    if (!tempLayerEnabled) {
        return {
            color: isHover ? '#1f2937' : '#4B5563',
            weight: isHover ? 3 : 2,
            fillColor: 'transparent',
            fillOpacity: 0
        };
    }

    const color = getColorByTemperature(temp);
    if (currentMapType === 'satellite') {
        return { color: isHover ? '#ffffff' : color, weight: isHover ? 3 : 2.5, fillColor: color, fillOpacity: isHover ? 0.3 : 0.1 };
    } else {
        return { color: isHover ? '#1e40af' : '#ffffff', weight: isHover ? 3 : 1.5, fillColor: color, fillOpacity: isHover ? 0.9 : 0.7 };
    }
}

const coreCities = ['昆明市', '玉溪市', '曲靖市'];
let cityLabelsEnabled = true;
let tempLayerEnabled = true;   // ★ 温度填色开关

function loadCityLabelsState() {
    const savedState = localStorage.getItem('cityLabelsEnabled');
    if (savedState !== null) {
        cityLabelsEnabled = savedState === 'true';
        const toggleBtn = document.getElementById('cityLabelsToggle');
        if (toggleBtn) toggleBtn.checked = cityLabelsEnabled;
    }
}

function saveCityLabelsState() {
    localStorage.setItem('cityLabelsEnabled', cityLabelsEnabled.toString());
}

function updateTempLayerVisibility() {
    if (geoJsonLayer) {
        geoJsonLayer.eachLayer(layer => {
            const w = getSafeWeatherData(layer.feature.properties.name);
            layer.setStyle(getFeatureStyle(w ? w.temp : 20, false));
        });
    }
}

function createCityLabels() {
    if (cityLabelsLayer) {
        leafletMap.removeLayer(cityLabelsLayer);
    }
    if (!cityLabelsEnabled) return;
    
    cityLabelsLayer = L.layerGroup();
    const zoom = leafletMap.getZoom();
    
    yunnanConfig.forEach(item => {
        let cityName = item.standardName;
        
        if (zoom < 8 && item.shortName) {
            cityName = item.shortName;
        } else {
            if (cityName.length > 6) {
                cityName = cityName.replace(/(哈尼族|彝族|壮族|苗族|白族|傣族|景颇族|傈僳族|藏族)/g, '$1<br>');
                cityName = cityName.replace('自治州', '<br>自治州');
            }
        }
        
        if (zoom > 10 && !coreCities.includes(item.standardName) && !coreCities.includes(item.shortName)) return;
        
        let center = cityCenters[item.standardName];
        if (!center) {
            console.warn(`未找到 ${item.standardName} 的中心坐标，使用配置中心`);
            center = item.center;
        }
        
        let baseFontSize = Math.max(11, Math.min(16, 10 + (zoom - 6) * 1.5));
        const displayName = cityName;
        const charCount = displayName.replace(/<br>/g, '').length;
        if (charCount > 8) baseFontSize = Math.max(10, baseFontSize - 2);
        
        const labelHtml = `<div class="city-label" style="
            font-size: ${baseFontSize}px;
            font-weight: bold;
            font-family: 'KaiTi', '楷体', 'STKaiti', serif;
            color: #000;
            text-shadow: 1px 1px 2px rgba(255,255,255,0.8);
            background: rgba(255, 255, 255, 0.7);
            padding: 4px 8px;
            border-radius: 6px;
            border: 1px solid rgba(100,100,100,0.3);
            white-space: nowrap;
            text-align: center;
            line-height: 1.4;
            box-shadow: 0 1px 4px rgba(0,0,0,0.1);
            backdrop-filter: blur(2px);
            max-width: 120px;
            word-break: keep-all;
        ">${displayName}</div>`;
        
        const tempSpan = document.createElement('span');
        tempSpan.style.visibility = 'hidden';
        tempSpan.style.position = 'absolute';
        tempSpan.style.fontSize = baseFontSize + 'px';
        tempSpan.style.fontWeight = 'bold';
        tempSpan.style.fontFamily = "'KaiTi', '楷体', 'STKaiti', serif";
        tempSpan.style.padding = '4px 8px';
        tempSpan.style.whiteSpace = 'nowrap';
        tempSpan.innerHTML = displayName.replace(/<br>/g, '');
        document.body.appendChild(tempSpan);
        let textWidth = tempSpan.offsetWidth;
        let textHeight = tempSpan.offsetHeight;
        document.body.removeChild(tempSpan);
        
        if (displayName.includes('<br>')) {
            textHeight = textHeight * 1.8;
            textWidth = Math.min(textWidth, 120);
        }
        
        const label = L.divIcon({
            html: labelHtml,
            className: 'city-label-icon',
            iconSize: [textWidth + 10, textHeight + 8],
            iconAnchor: [(textWidth + 10) / 2, (textHeight + 8) / 2]
        });
        
        L.marker(center, { icon: label, zIndexOffset: 300 }).addTo(cityLabelsLayer);
    });
    
    cityLabelsLayer.addTo(leafletMap);
    leafletMap.addLayer(cityLabelsLayer);
}

function updateCityLabelsSize() {
    createCityLabels();
}

function loadGeo() {
    fetch('yunnan_geo.json')
        .then(res => res.json())
        .then(data => {
            geoJsonLayer = L.geoJSON(data, {
                style: function(feature) {
                    const w = getSafeWeatherData(feature.properties.name);
                    return getFeatureStyle(w ? w.temp : 20, false);
                },
                onEachFeature: function(feature, layer) {
                    // 城市天气弹窗展示的缩放阈值：放大到街道级别(>10)后不再显示
                    const CITY_POPUP_MAX_ZOOM = 10;
                    layer.on({
                        mouseover: function(e) {
                            const w = getSafeWeatherData(feature.properties.name);
                            const hoverStyle = getFeatureStyle(w ? w.temp : 20, true);
                            layer.setStyle(hoverStyle);
                            // 仅在缩放级别较低（省/市视野）时显示城市天气弹窗，避免遮挡高倍率下的 POI 等元素
                            if (w && leafletMap.getZoom() <= CITY_POPUP_MAX_ZOOM) {
                                this._cityPopup = L.popup({ className: 'city-popup' })
                                    .setLatLng(e.latlng)
                                    .setContent(`
                                        <div style="text-align:center;">
                                            <h4 style="color: #1e40af; margin-bottom: 5px;">${w.standardName}</h4>
                                            <div style="font-size: 20px; font-weight: bold;">${w.temp}°C</div>
                                            <div style="color: #6b7280; font-size:12px;">${w.text}</div>
                                            <div style="color: #3b82f6; font-size:12px; margin-top:5px; font-weight:bold;">点击获取 AI 穿搭 👉</div>
                                        </div>
                                    `).openOn(leafletMap);
                            }
                        },
                        mouseout: function(e) {
                            const w = getSafeWeatherData(feature.properties.name);
                            layer.setStyle(getFeatureStyle(w ? w.temp : 20, false));
                            // 关闭城市天气弹窗（仅低缩放级别时存在）
                            if (this._cityPopup) {
                                leafletMap.removeLayer(this._cityPopup);
                                this._cityPopup = null;
                            } else {
                                leafletMap.closePopup();
                            }
                        },
                        click: function(e) {
                            const w = getSafeWeatherData(feature.properties.name);
                            if (w) {
                                updateMainPanel(w.standardName, w);
                                showReviews(w.standardName);
                            }
                        }
                    });
                }
            }).addTo(leafletMap);
            
            geoJsonLayer.eachLayer(layer => {
                const name = layer.feature.properties.name;
                const center = layer.getBounds().getCenter();
                cityCenters[name] = [center.lat, center.lng];
            });
            
            geoJsonLayer.eachLayer(layer => layer.bringToBack());
            createCityLabels();
        }).catch(err => console.error("GeoJSON加载失败:", err));
}

// ==========================================
// 6. 路线规划与分析
// ==========================================
let weatherPathLayers = [];
let currentAdminLevel = 'city';
let weatherPathEnabled = true;
let routeWeatherData = [];

function loadRouteStates() {
    const savedLevel = localStorage.getItem('adminLevel');
    const savedWeatherPath = localStorage.getItem('weatherPathEnabled');
    if (savedLevel) currentAdminLevel = savedLevel;
    if (savedWeatherPath !== null) {
        weatherPathEnabled = savedWeatherPath === 'true';
        document.getElementById('weatherPathToggle').checked = weatherPathEnabled;
    }
}

function saveRouteStates() {
    localStorage.setItem('adminLevel', currentAdminLevel);
    localStorage.setItem('weatherPathEnabled', weatherPathEnabled.toString());
}

function clearWeatherPathLayers() {
    weatherPathLayers.forEach(layer => { if (leafletMap.hasLayer(layer)) leafletMap.removeLayer(layer); });
    weatherPathLayers = [];
}

// ==========================================
// 分层设色法 - 温度热力图层 (替代等温线)
// ==========================================
let isothermSamplePoints = null;
let isothermCanvasOverlay = null;

// 十六进颜色转 RGB
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 96, g: 165, b: 250 };
}

// IDW 插值（使用距离最近的 K 个点）
function idwInterpolate(lng, lat, points, k) {
    // 计算所有距离
    const distances = points.map((p, idx) => ({
        idx: idx,
        dist: Math.sqrt((p.lng - lng) ** 2 + (p.lat - lat) ** 2)
    }));
    
    // 排序取最近的 k 个点
    distances.sort((a, b) => a.dist - b.dist);
    const nearest = distances.slice(0, k);
    
    // 如果距离为 0，直接返回该点温度
    if (nearest[0].dist < 1e-8) {
        return points[nearest[0].idx].temp;
    }
    
    let numerator = 0;
    let denominator = 0;
    for (let i = 0; i < nearest.length; i++) {
        const d = nearest[i].dist;
        const w = 1 / (d * d);  // IDW power=2
        numerator += points[nearest[i].idx].temp * w;
        denominator += w;
    }
    
    return denominator > 0 ? numerator / denominator : 20;
}

// 为分层设色法生成 Canvas 热力图
function createHypsometricOverlay() {
    if (!isothermSamplePoints || isothermSamplePoints.length === 0) return;
    
    // 降采样以减少计算量
    let samplePoints = isothermSamplePoints;
    if (samplePoints.length > 2000) {
        const step = Math.ceil(samplePoints.length / 2000);
        samplePoints = samplePoints.filter((_, i) => i % step === 0);
    }
    
    // 计算数据范围
    let minLat = Infinity, maxLat = -Infinity;
    let minLng = Infinity, maxLng = -Infinity;
    samplePoints.forEach(p => {
        if (p.lat < minLat) minLat = p.lat;
        if (p.lat > maxLat) maxLat = p.lat;
        if (p.lng < minLng) minLng = p.lng;
        if (p.lng > maxLng) maxLng = p.lng;
    });
    
    // 添加边距
    const latPad = (maxLat - minLat) * 0.08;
    const lngPad = (maxLng - minLng) * 0.08;
    minLat -= latPad; maxLat += latPad;
    minLng -= lngPad; maxLng += lngPad;
    
    // Canvas 尺寸
    const width = 400;
    const height = 350;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    
    const lngStep = (maxLng - minLng) / width;
    const latStep = (maxLat - minLat) / height;
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const lng = minLng + x * lngStep;
            const lat = maxLat - y * latStep;
            
            const temp = idwInterpolate(lng, lat, samplePoints, 8);
            const color = getColorByTemperature(temp);
            const rgb = hexToRgb(color);
            
            const idx = (y * width + x) * 4;
            data[idx] = rgb.r;
            data[idx + 1] = rgb.g;
            data[idx + 2] = rgb.b;
            data[idx + 3] = 200;  // 固定透明度，外层用 overlay opacity 控制
        }
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    // 移除旧图层
    if (isothermCanvasOverlay && leafletMap.hasLayer(isothermCanvasOverlay)) {
        leafletMap.removeLayer(isothermCanvasOverlay);
    }
    
    // 创建图片叠加层
    const bounds = [[minLat, minLng], [maxLat, maxLng]];
    isothermCanvasOverlay = L.imageOverlay(canvas.toDataURL(), bounds, {
        opacity: isothermOpacity,
        className: 'isotherm-heatmap-overlay'
    });
}

function loadIsotherms() {
    if (isothermLayer) {
        if (leafletMap.hasLayer(isothermLayer)) leafletMap.removeLayer(isothermLayer);
        isothermLayer = null;
    }
    if (isothermCanvasOverlay && leafletMap.hasLayer(isothermCanvasOverlay)) {
        leafletMap.removeLayer(isothermCanvasOverlay);
        isothermCanvasOverlay = null;
    }
    
    fetch('isotherms_avg.geojson')
        .then(res => res.json())
        .then(data => {
            // 提取所有轮廓点作为采样点
            isothermSamplePoints = [];
            data.features.forEach(feature => {
                const temp = feature.properties.temp;
                if (feature.geometry && feature.geometry.coordinates) {
                    const coords = feature.geometry.type === 'MultiLineString'
                        ? feature.geometry.coordinates.flat()
                        : feature.geometry.coordinates;
                    coords.forEach(coord => {
                        isothermSamplePoints.push({
                            lng: coord[0],
                            lat: coord[1],
                            temp: temp
                        });
                    });
                }
            });
            
            // 创建分层设色叠加层
            createHypsometricOverlay();
            
            if (isothermEnabled) {
                if (isothermCanvasOverlay) {
                    isothermCanvasOverlay.addTo(leafletMap);
                }
            }
        })
        .catch(err => console.warn('加载等温线数据失败:', err));
}

function toggleIsotherm() {
    if (!isothermSamplePoints) {
        loadIsotherms();
    }
    if (isothermEnabled) {
        if (isothermCanvasOverlay && !leafletMap.hasLayer(isothermCanvasOverlay)) {
            isothermCanvasOverlay.addTo(leafletMap);
        }
    } else {
        if (isothermCanvasOverlay && leafletMap.hasLayer(isothermCanvasOverlay)) {
            leafletMap.removeLayer(isothermCanvasOverlay);
        }
    }
    const opacityCtrl = document.getElementById('isothermOpacityControl');
    if (opacityCtrl) {
        opacityCtrl.style.display = isothermEnabled ? '' : 'none';
    }
}

function updateIsothermOpacity() {
    if (isothermCanvasOverlay) {
        isothermCanvasOverlay.setOpacity(isothermOpacity);
    }
}

document.getElementById('weatherPathToggle').addEventListener('change', function() {
    weatherPathEnabled = this.checked;
    saveRouteStates();
    if (!weatherPathEnabled) clearWeatherPathLayers();
});

async function getCoordinatesInfo(address) {
    const res = await fetchWithTimeout(`https://restapi.amap.com/v3/geocode/geo?address=${address}&key=${config.amapApiKey}`);
    const data = await res.json();
    if(data.status === '1' && data.geocodes.length > 0) {
        return { 
            location: data.geocodes[0].location, 
            adcode: data.geocodes[0].adcode,
            level: data.geocodes[0].level
        };
    }
    return null;
}

function getWeatherIcon(weather) {
    if (weather.includes('晴')) return '☀️';
    if (weather.includes('雨')) return '🌧️';
    if (weather.includes('云')) return '☁️';
    if (weather.includes('雪')) return '❄️';
    if (weather.includes('雾')) return '🌫️';
    if (weather.includes('霾')) return '😷';
    return '🌤️';
}

async function getWeatherAlongRoute(steps) {
    const weatherData = [];
    const processedDistricts = new Set();
    const maxLabels = 8;
    let labelCount = 0;
    
    for (const step of steps) {
        if (labelCount >= maxLabels) break;
        const polyline = step.polyline.split(';');
        const centerIndex = Math.floor(polyline.length / 2);
        const centerPoint = polyline[centerIndex];
        const [lng, lat] = centerPoint.split(',');
        try {
            const geoRes = await fetchWithTimeout(`https://restapi.amap.com/v3/geocode/regeo?location=${lng},${lat}&key=${config.amapApiKey}`);
            const geoData = await geoRes.json();
            if (geoData.status === '1' && geoData.regeocode.addressComponent) {
                const addressComponent = geoData.regeocode.addressComponent;
                const adcode = addressComponent.adcode;
                const district = addressComponent.district || addressComponent.city || addressComponent.province;
                if (processedDistricts.has(district)) continue;
                processedDistricts.add(district);
                
                const weatherRes = await fetchWithTimeout(`https://restapi.amap.com/v3/weather/weatherInfo?key=${config.amapApiKey}&city=${adcode}&extensions=all`);
                const weatherInfo = await weatherRes.json();
                
                if (weatherInfo.status === '1') {
                    let temperature = '';
                    let weather = '';
                    let humidity = '';
                    let windDirection = '';
                    let windPower = '';
                    
                    if (weatherInfo.forecasts && weatherInfo.forecasts.length > 0) {
                        const forecasts = weatherInfo.forecasts[0];
                        if (forecasts.casts && forecasts.casts.length > 0) {
                            const futureCasts = forecasts.casts.slice(1, 4);
                            if (futureCasts.length > 0) {
                                const sumDayTemp = futureCasts.reduce((sum, cast) => sum + parseInt(cast.daytemp), 0);
                                temperature = (sumDayTemp / futureCasts.length).toFixed(1);
                                const weatherCount = {};
                                futureCasts.forEach(cast => {
                                    const w = cast.dayweather;
                                    weatherCount[w] = (weatherCount[w] || 0) + 1;
                                });
                                let maxCount = 0;
                                for (let [w, count] of Object.entries(weatherCount)) {
                                    if (count > maxCount) {
                                        maxCount = count;
                                        weather = w;
                                    }
                                }
                            }
                        }
                    }
                    
                    if (!temperature && weatherInfo.lives && weatherInfo.lives.length > 0) {
                        const liveWeather = weatherInfo.lives[0];
                        temperature = liveWeather.temperature;
                        weather = liveWeather.weather;
                        humidity = liveWeather.humidity;
                        windDirection = liveWeather.winddirection;
                        windPower = liveWeather.windpower;
                    }
                    
                    weatherData.push({
                        location: [parseFloat(lat), parseFloat(lng)],
                        district: district,
                        adcode: adcode,
                        weather: weather || '晴',
                        temperature: temperature || '20',
                        humidity: humidity || 'N/A',
                        windDirection: windDirection || 'N/A',
                        windPower: windPower || 'N/A'
                    });
                    labelCount++;
                }
            }
        } catch (err) {
            console.error('获取途经区域天气失败:', err);
        }
        await sleep(200);
    }
    return weatherData;
}

function createWeatherChart(weatherData) {
    if (!weatherData || weatherData.length === 0) return '';
    
    const temps = weatherData.map(w => parseInt(w.temperature));
    const minTemp = Math.min(...temps) - 2;
    const maxTemp = Math.max(...temps) + 2;
    const range = maxTemp - minTemp || 1;
    
    const width = 280;
    const height = 80;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    const points = weatherData.map((w, i) => {
        const x = padding + (i / (weatherData.length - 1 || 1)) * chartWidth;
        const y = padding + chartHeight - ((parseInt(w.temperature) - minTemp) / range) * chartHeight;
        return `${x},${y}`;
    });
    
    const linePath = `M${points.join(' L')}`;
    const areaPath = `${linePath} L${width - padding},${height - padding} L${padding},${height - padding} Z`;
    
    // 区县名称标签
    const labels = weatherData.map((w, i) => {
        const x = padding + (i / (weatherData.length - 1 || 1)) * chartWidth;
        return `<text x="${x}" y="${height - 5}" text-anchor="middle" font-size="9" fill="#6b7280">${w.district.slice(0, 4)}</text>`;
    }).join('');
    
    // ★ 新增：温度数值标签，显示在每个圆点的上方
    const tempLabels = weatherData.map((w, i) => {
        const x = padding + (i / (weatherData.length - 1 || 1)) * chartWidth;
        const y = padding + chartHeight - ((parseInt(w.temperature) - minTemp) / range) * chartHeight;
        return `<text x="${x}" y="${y - 8}" text-anchor="middle" font-size="9" fill="#ef4444" font-weight="bold">${w.temperature}℃</text>`;
    }).join('');
    
    return `
        <div style="margin-top: 10px; background: #f8fafc; border-radius: 8px; padding: 10px;">
            <div style="font-size: 12px; font-weight: bold; color: #1e40af; margin-bottom: 8px;">🌡️ 路线温度变化</div>
            <svg width="${width}" height="${height}" style="display: block;">
                <defs>
                    <linearGradient id="tempGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color:#ef4444;stop-opacity:0.3"/>
                        <stop offset="100%" style="stop-color:#ef4444;stop-opacity:0.05"/>
                    </linearGradient>
                </defs>
                <path d="${areaPath}" fill="url(#tempGradient)"/>
                <path d="${linePath}" fill="none" stroke="#ef4444" stroke-width="2"/>
                ${weatherData.map((w, i) => {
                    const x = padding + (i / (weatherData.length - 1 || 1)) * chartWidth;
                    const y = padding + chartHeight - ((parseInt(w.temperature) - minTemp) / range) * chartHeight;
                    return `<circle cx="${x}" cy="${y}" r="4" fill="#ef4444" stroke="white" stroke-width="1.5"/>`;
                }).join('')}
                ${tempLabels}
                ${labels}
            </svg>
            <div style="display: flex; justify-content: space-between; font-size: 10px; color: #6b7280; margin-top: 5px;">
                <span>最高: ${maxTemp}℃</span>
                <span>最低: ${minTemp}℃</span>
            </div>
        </div>
    `;
}

function showWeatherAlongRoute(weatherData) {
    clearWeatherPathLayers();
    if (!weatherPathEnabled) return;
    
    routeWeatherData = weatherData;
    
    setTimeout(() => {
        const totalCount = weatherData.length;
        weatherData.forEach((item, index) => {
            const icon = getWeatherIcon(item.weather);
            // 每个标记递增 zIndexOffset，确保后面的标记不会被前面的遮挡
            // 起始值310，高于城市标签(300)和路线线条(200)，低于起终点(400/500)
            const markerZIndex = 310 + index;
            // 动态计算气泡偏移：如果天气标记数量多，交替偏移避免堆叠
            const offsetY = (index % 2 === 0 && totalCount > 3) ? -35 : 15;
            
            const weatherMarker = L.divIcon({
                html: `<div class="weather-path-marker" style="background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(10px); padding: 5px 10px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; pointer-events: auto; cursor: pointer;">
                        <span>${icon}</span>
                        <span style="font-size: 12px; font-weight: bold;">${item.weather}</span>
                        <span style="font-size: 11px; color: #ef4444; font-weight: bold;">${item.temperature}℃</span>
                      </div>`,
                className: 'weather-path-marker-icon',
                iconSize: null,
                iconAnchor: null,
                popupAnchor: [0, offsetY - 5]
            });
            const marker = L.marker(item.location, { icon: weatherMarker, zIndexOffset: markerZIndex })
            .bindPopup(`
                <div style="padding: 10px;">
                    <div style="font-weight: bold; margin-bottom: 5px;">${item.district}</div>
                    <div style="display: flex; align-items: center; gap: 5px; margin-bottom: 3px;">
                        <span>${icon}</span>
                        <span>${item.weather}</span>
                    </div>
                    <div style="font-size: 12px; color: #6b7280; margin-bottom: 2px;">温度: ${item.temperature}℃</div>
                    <div style="font-size: 12px; color: #6b7280; margin-bottom: 2px;">湿度: ${item.humidity}%</div>
                    <div style="font-size: 12px; color: #6b7280;">风向: ${item.windDirection} ${item.windPower}级</div>
                </div>
            `)
            .addTo(leafletMap);
            
            // 鼠标悬停时提升 zIndex，并缩放
            marker.on('mouseover', function() {
                const iconEl = this._icon;
                if (iconEl) { 
                    iconEl.style.transform = 'scale(1.1)'; 
                    iconEl.style.zIndex = 1000;
                    // 提升整个 marker pane 的层级
                    this.setZIndexOffset(1000);
                }
            });
            marker.on('mouseout', function() {
                const iconEl = this._icon;
                if (iconEl) { 
                    iconEl.style.transform = 'scale(1)'; 
                    iconEl.style.zIndex = '';
                    this.setZIndexOffset(markerZIndex);
                }
            });
            marker.on('click', function(e) {
                e.originalEvent.stopPropagation();
                leafletMap.removeLayer(this);
                const idx = weatherPathLayers.indexOf(this);
                if (idx > -1) weatherPathLayers.splice(idx, 1);
            });
            weatherPathLayers.push(marker);
        });
    }, 500);
}

function createTeardropIconWithLabel(color, labelText) {
    return L.divIcon({
        html: `
            <div style="display: flex; flex-direction: column; align-items: center;">
                <div style="
                    width: 0;
                    height: 0;
                    border-left: 12px solid transparent;
                    border-right: 12px solid transparent;
                    border-bottom: 20px solid ${color};
                    border-radius: 50%;
                    transform: rotate(180deg);
                    box-shadow: 0 3px 8px rgba(0,0,0,0.3);
                    margin-bottom: 2px;
                "></div>
                <div style="
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 3px 8px;
                    border-radius: 12px;
                    font-size: 13px;
                    font-weight: bold;
                    white-space: nowrap;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                    border: 1px solid rgba(255,255,255,0.3);
                    backdrop-filter: blur(4px);
                    margin-top: -8px;
                ">${labelText}</div>
            </div>
        `,
        className: 'teardrop-marker-label',
        iconSize: [24, 50],
        iconAnchor: [12, 48],
        popupAnchor: [0, -48]
    });
}

let isRouteSearching = false;

document.getElementById('searchRoute').onclick = async () => {
    if (isRouteSearching) return;

    const origin = document.getElementById('origin').value;
    const dest = document.getElementById('destination').value;
    const optionsPanel = document.getElementById('routeOptions');
    const searchBtn = document.getElementById('searchRoute');

    if(!origin || !dest) return alert("请输入起终点");

    isRouteSearching = true;
    searchBtn.disabled = true;
    searchBtn.textContent = '搜索中…';
    
    routeLayers.forEach(layer => leafletMap.removeLayer(layer));
    routeLayers = [];
    clearWeatherPathLayers();
    if (tempStartMarker) leafletMap.removeLayer(tempStartMarker);
    if (tempEndMarker) leafletMap.removeLayer(tempEndMarker);
    
    optionsPanel.innerHTML = '<p style="text-align:center; padding:10px; color:#6b7280;">🔍 正在智能规划与拉取天气...</p>';
    
    const originInfo = await getCoordinatesInfo(origin);
    await sleep(200);
    const destInfo = await getCoordinatesInfo(dest);
    if(!originInfo || !destInfo) {
        optionsPanel.innerHTML = '<p style="color:#ef4444;">解析失败，请输入更具体的地址(如:大理古城)</p>';
        searchBtn.disabled = false;
        searchBtn.textContent = '🗺️ 路线规划';
        isRouteSearching = false;
        return;
    }
    
    const [originLng, originLat] = originInfo.location.split(',').map(Number);
    const [destLng, destLat] = destInfo.location.split(',').map(Number);
    
    const startIcon = createTeardropIconWithLabel('#10b981', origin);
    const endIcon = createTeardropIconWithLabel('#ef4444', dest);
    
    tempStartMarker = L.marker([originLat, originLng], { icon: startIcon, zIndexOffset: 500 })
        .bindPopup(`<b>起点</b><br>${origin}`).addTo(leafletMap);
    tempEndMarker = L.marker([destLat, destLng], { icon: endIcon, zIndexOffset: 500 })
        .bindPopup(`<b>终点</b><br>${dest}`).addTo(leafletMap);
    
    routeLayers.push(tempStartMarker, tempEndMarker);

    try {
        await sleep(200);
        
        // 主路线：策略0（默认速度优先，保证100%能搜到）
        const mainRes = await fetchWithTimeout(
            `https://restapi.amap.com/v3/direction/driving?origin=${originInfo.location}&destination=${destInfo.location}&strategy=0&key=${config.amapApiKey}`
        );
        const mainData = await mainRes.json();
        
        if (!(mainData.status === '1' && mainData.route && mainData.route.paths && mainData.route.paths.length > 0)) {
            optionsPanel.innerHTML = '<p style="color:#ef4444;">路线规划异常，可能无法驾车到达</p>';
            return;
        }
        
        // 辅助多策略（可选，失败不影响主路线展示）
        const strategies = [
            { id: 1, name: '费用优先', desc: '避免收费', color: '#10b981' },
            { id: 2, name: '距离优先', desc: '最短路径', color: '#f59e0b' },
            { id: 4, name: '躲避拥堵', desc: '实时避堵', color: '#8b5cf6' }
        ];
        
        const altPromises = strategies.map(s =>
            fetchWithTimeout(`https://restapi.amap.com/v3/direction/driving?origin=${originInfo.location}&destination=${destInfo.location}&strategy=${s.id}&key=${config.amapApiKey}`)
                .then(r => r.json())
                .then(data => (data.status==='1' && data.route && data.route.paths && data.route.paths.length>0) ? { ...s, data } : null)
                .catch(() => null)
        );
        const altResults = (await Promise.all(altPromises)).filter(r => r !== null);
        
        // 合并主路线 + 备选路线，去重
        const allRoutes = [
            { id: 0, name: '速度优先', desc: '默认路线', color: '#3b82f6', data: mainData },
            ...altResults
        ];
        const uniqueRoutes = [];
        const distanceSet = new Set();
        allRoutes.forEach(r => {
            const d = r.data.route.paths[0].distance;
            const rounded = Math.round(d / 1000 * 10) / 10;
            if (!distanceSet.has(rounded)) { distanceSet.add(rounded); uniqueRoutes.push(r); }
        });
        
        // 🌤️ 气象智能打分：每条路线综合起终点天气、避免降雨预警、温度舒适度
        await sleep(300);
        // 取起点和终点的 adcode
        const originAdcode = originInfo.adcode || '';
        const destAdcode = destInfo.adcode || '';
        
        // 并发获取起终点天气
        async function fetchCityWeather(adcode) {
            if (!adcode) return null;
            try {
                const res = await fetchWithTimeout(
                    `https://restapi.amap.com/v3/weather/weatherInfo?key=${config.amapApiKey}&city=${adcode}&extensions=base`
                );
                const data = await res.json();
                return (data.status === '1' && data.lives && data.lives.length > 0) ? data.lives[0] : null;
            } catch (e) { return null; }
        }
        
        const [originWeather, destWeatherLive] = await Promise.all([
            originAdcode !== destAdcode ? fetchCityWeather(originAdcode) : Promise.resolve(null),
            fetchCityWeather(destAdcode)
        ]);
        
        // 对每条路线进行气象打分
        function scoreRouteWeather(route) {
            let score = 50; // 基础分
            const details = [];
            
            const checkPoints = [
                { name: '起点', weather: originWeather || destWeatherLive },
                { name: '终点', weather: destWeatherLive }
            ];
            
            checkPoints.forEach(cp => {
                if (!cp.weather) return;
                const w = cp.weather;
                const temp = parseFloat(w.temperature) || 20;
                const weatherText = (w.weather || '').toLowerCase();
                
                // 降雨扣除（最关键）
                if (weatherText.includes('雨')) {
                    score -= 25;
                    details.push(`${cp.name}有雨`);
                } else if (weatherText.includes('雪')) {
                    score -= 20;
                    details.push(`${cp.name}有雪`);
                } else if (weatherText.includes('阴')) {
                    score -= 5;
                    details.push(`${cp.name}阴天`);
                } else if (weatherText.includes('晴') || weatherText.includes('云')) {
                    score += 15;
                    details.push(`${cp.name}天气好`);
                }
                
                // 温度舒适度
                if (temp >= 18 && temp <= 26) {
                    score += 10;
                    details.push(`${cp.name}温度舒适`);
                } else if (temp >= 10 && temp < 18) {
                    score += 5;
                } else if (temp > 26 && temp <= 32) {
                    score += 3;
                } else if (temp > 32) {
                    score -= 10;
                    details.push(`${cp.name}高温`);
                } else if (temp < 10) {
                    score -= 10;
                    details.push(`${cp.name}低温`);
                }
                
                // 大风预警
                const windPower = parseInt(w.windpower) || 1;
                if (windPower >= 6) {
                    score -= 15;
                    details.push(`${cp.name}大风${windPower}级`);
                }
            });
            
            // 路线距离/时长微调（短路线略有加分）
            if (route.data.route.paths[0].distance < 100000) score += 5;
            
            // 雨天额外惩罚：如果起终点都下雨
            const bothRain = checkPoints.every(cp => cp.weather && (cp.weather.weather || '').includes('雨'));
            if (bothRain) score -= 15;
            
            return {
                score: Math.max(0, Math.min(100, score)),
                details: details.join('；') || '天气宜行',
                originWeather,
                destWeather: destWeatherLive
            };
        }
        
        // 打分并排序
        const scoredRoutes = uniqueRoutes.map(r => ({
            ...r,
            weatherScore: scoreRouteWeather(r)
        }));
        scoredRoutes.sort((a, b) => b.weatherScore.score - a.weatherScore.score);
        
        // 替换为排序后的路线
        const sortedRoutes = scoredRoutes;
        
        let activeRouteIndex = 0;
        let allRouteLayers = [];
        
        function drawRoute(routeInfo, index, isActive) {
            const path = routeInfo.data.route.paths[0];
            let latlngs = [];
            let highways = new Set();
            path.steps.forEach(step => {
                if(step.road && step.road.includes("高速")) highways.add(step.road);
                const polyline = step.polyline.split(';');
                polyline.forEach(point => {
                    const [lng, lat] = point.split(',');
                    latlngs.push([parseFloat(lat), parseFloat(lng)]);
                });
            });
            
            const lineLayer = L.polyline(latlngs, {
                color: routeInfo.color,
                weight: isActive ? 6 : 3,
                opacity: isActive ? 0.9 : 0.5,
                zIndexOffset: isActive ? 200 : 100,
                dashArray: isActive ? null : '10, 6'
            }).addTo(leafletMap);
            
            return {
                routeInfo,
                lineLayer,
                latlngs,
                highways,
                path,
                distance: (path.distance / 1000).toFixed(1),
                duration: path.duration,
                toll: path.tolls || 0,
                weatherScore: routeInfo.weatherScore
            };
        }
        
        // 计算到达时间和天气
        await sleep(200);
        const weatherRes = await fetchWithTimeout(`https://restapi.amap.com/v3/weather/weatherInfo?key=${config.amapApiKey}&city=${destInfo.adcode}&extensions=all`);
        const weatherDataDest = await weatherRes.json();
        let destWeatherHtml = "目的地天气暂无数据";
        if(weatherDataDest.status === '1' && weatherDataDest.forecasts.length > 0) {
            const destWeather = weatherDataDest.forecasts[0].casts[0];
            destWeatherHtml = `目的地今日：<span style="color:#f97316; font-weight:bold;">${destWeather.dayweather} (${destWeather.nighttemp}~${destWeather.daytemp}℃)</span>`;
        }
        
        // 绘制所有路线
        allRouteLayers = sortedRoutes.map((r, i) => drawRoute(r, i, i === 0));
        routeLayers = allRouteLayers.map(l => l.lineLayer);
        
        // 起终点标记
        const firstPath = sortedRoutes[0].data.route.paths[0];
        let firstLatlngs = [];
        firstPath.steps.forEach(step => {
            const polyline = step.polyline.split(';');
            polyline.forEach(point => {
                const [lng, lat] = point.split(',');
                firstLatlngs.push([parseFloat(lat), parseFloat(lng)]);
            });
        });
        
        if (tempStartMarker) leafletMap.removeLayer(tempStartMarker);
        if (tempEndMarker) leafletMap.removeLayer(tempEndMarker);
        routeLayers = routeLayers.filter(l => l !== tempStartMarker && l !== tempEndMarker);
        
        const formalStartIcon = createTeardropIconWithLabel('#059669', origin);
        const formalEndIcon = createTeardropIconWithLabel('#dc2626', dest);
        const startMarker = L.marker(firstLatlngs[0], { icon: formalStartIcon, zIndexOffset: 400 })
            .bindPopup("起点: " + origin).addTo(leafletMap);
        const endMarker = L.marker(firstLatlngs[firstLatlngs.length - 1], { icon: formalEndIcon, zIndexOffset: 400 })
            .bindPopup("终点: " + dest).addTo(leafletMap);
        routeLayers.push(startMarker, endMarker);
        
        leafletMap.fitBounds(L.latLngBounds([firstLatlngs[0], firstLatlngs[firstLatlngs.length - 1]]), { padding: [50, 50] });
        
        // 路线切换函数
        function switchRoute(index) {
            activeRouteIndex = index;
            allRouteLayers.forEach((layer, i) => {
                leafletMap.removeLayer(layer.lineLayer);
                const isActive = (i === index);
                const newLayer = L.polyline(layer.latlngs, {
                    color: layer.routeInfo.color,
                    weight: isActive ? 6 : 3,
                    opacity: isActive ? 0.9 : 0.5,
                    zIndexOffset: isActive ? 200 : 100,
                    dashArray: isActive ? null : '10, 6'
                }).addTo(leafletMap);
                layer.lineLayer = newLayer;
            });
            
            // 更新路线图层引用
            routeLayers = [];
            allRouteLayers.forEach(l => routeLayers.push(l.lineLayer));
            routeLayers.push(startMarker, endMarker);
            
            renderRoutePanel();
        }
        
        // 渲染路线面板
        function renderRoutePanel() {
            const route = allRouteLayers[activeRouteIndex];
            const durationMins = Math.floor(route.duration / 60);
            const hours = Math.floor(durationMins / 60);
            const mins = durationMins % 60;
            const timeStr = hours > 0 ? `${hours}小时${mins}分` : `${mins}分钟`;
            const arrivalTime = new Date(new Date().getTime() + route.duration * 1000);
            const arrivalStr = `${arrivalTime.getHours().toString().padStart(2,'0')}:${arrivalTime.getMinutes().toString().padStart(2,'0')}`;
            const toll = route.toll > 0 ? `${route.toll}元` : '免费';
            
            let routeButtonsHtml = allRouteLayers.map((r, i) => {
                const isActive = i === activeRouteIndex;
                const ws = r.weatherScore || { score: 50, details: '' };
                const scoreColor = ws.score >= 80 ? '#22c55e' : ws.score >= 60 ? '#f59e0b' : '#ef4444';
                const scoreLabel = ws.score >= 80 ? '⭐ 最优天气' : ws.score >= 60 ? '👍 天气良好' : '⚠️ 天气一般';
                const activeStyle = isActive ? 
                    `border: 2px solid ${r.routeInfo.color}; background: ${r.routeInfo.color}15;` : 
                    'border: 1px solid #e5e7eb;';
                return `
                <div class="route-option" data-index="${i}" style="
                    ${activeStyle}
                    padding: 10px 12px;
                    border-radius: 8px;
                    margin-bottom: 6px;
                    cursor: pointer;
                    transition: all 0.2s;
                ">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="
                            width: 18px; height: 18px; border-radius: 50%;
                            background: ${r.routeInfo.color};
                            display: inline-block;
                            flex-shrink: 0;
                        "></span>
                        <div style="flex:1; min-width:0;">
                            <div style="display:flex; align-items:center; gap:6px;">
                                <span style="font-weight:bold; font-size:13px; color:#1f2937;">${r.routeInfo.name} · ${r.routeInfo.desc}</span>
                                <span style="font-size:10px; padding:1px 6px; border-radius:8px; background:${scoreColor}15; color:${scoreColor}; font-weight:bold;">${ws.score}分</span>
                                ${i === 0 ? '<span style="font-size:10px; padding:1px 6px; border-radius:8px; background:#eff6ff; color:#3b82f6;">🏆 推荐</span>' : ''}
                            </div>
                            <div style="font-size:11px; color:#6b7280;">
                                📏 ${r.distance}km &nbsp; ⏱️ ${Math.floor(r.duration/60)}分钟 &nbsp; 🎫 ${r.toll > 0 ? r.toll+'元' : '免费'}
                            </div>
                            <div style="font-size:10px; color:${scoreColor}; margin-top:2px;">${scoreLabel} · ${ws.details}</div>
                        </div>
                        ${isActive ? '<span style="font-size:16px;color:'+r.routeInfo.color+';">✓</span>' : ''}
                    </div>
                </div>`;
            }).join('');
            
            optionsPanel.innerHTML = `
                <div style="background:#eff6ff; padding:15px; border-radius:8px; margin-top:12px;">
                    <div style="font-weight:bold; color:#1e40af; margin-bottom:6px;">✅ 共 ${allRouteLayers.length} 条路线 · 按天气最优排序</div>
                    <div style="font-size:11px; color:#6b7280; margin-bottom:8px;">🌤️ 综合起终点降雨、温度、风力自动打分，优先推荐天气最优路线</div>
                    <div style="font-size:14px; margin-bottom:3px;">📏 总里程：${route.distance} km</div>
                    <div style="font-size:14px; margin-bottom:3px;">⏱️ 预计驾车：${timeStr}</div>
                    <div style="font-size:14px; margin-bottom:3px;">🎫 预估路费：${toll}</div>
                    <div class="arrival-info">
                        <strong>🕒 预计 ${arrivalStr} 到达</strong><br>
                        ${destWeatherHtml}
                    </div>
                    <div style="margin-top:10px; font-size:12px;">
                        <p style="color:#6b7280; margin-bottom:4px;">🛣️ 途径主要高速：</p>
                        ${Array.from(route.highways).map(h => `<span class="highway-tag">${h}</span>`).join('') || '暂无高速路段'}
                    </div>
                </div>
                <div style="margin-top:10px;">
                    <div style="font-size:12px; color:#6b7280; margin-bottom:6px;">📋 点按切换路线：</div>
                    ${routeButtonsHtml}
                </div>
            `;
            
            // 绑定路线切换事件
            optionsPanel.querySelectorAll('.route-option').forEach(btn => {
                btn.addEventListener('click', function() {
                    const idx = parseInt(this.dataset.index);
                    if (idx !== activeRouteIndex) switchRoute(idx);
                });
                btn.addEventListener('mouseenter', function() {
                    if (parseInt(this.dataset.index) !== activeRouteIndex) {
                        this.style.background = '#f3f4f6';
                    }
                });
                btn.addEventListener('mouseleave', function() {
                    if (parseInt(this.dataset.index) !== activeRouteIndex) {
                        this.style.background = '';
                    }
                });
            });
        }
        
        renderRoutePanel();
        
        // 天气路径（基于第一条路线）
        const weatherAlongRoute = await getWeatherAlongRoute(firstPath.steps);
        routeWeatherData = weatherAlongRoute;
        if (weatherPathEnabled) {
            showWeatherAlongRoute(weatherAlongRoute);
        }
        
        if (originInfo.level === 'district' || destInfo.level === 'district') {
            currentAdminLevel = 'district';
        } else {
            currentAdminLevel = 'city';
        }
        saveRouteStates();
        
    } catch (err) {
        optionsPanel.innerHTML = '<p style="color:#ef4444;">请求失败，请检查网络</p>';
    } finally {
        isRouteSearching = false;
        searchBtn.disabled = false;
        searchBtn.textContent = '🗺️ 路线规划';
    }
};

// ==========================================
// 7. 程序启动入口
// ==========================================
window.onload = async () => {
    updateDate();
    loadGeo(); 
    loadRouteStates();
    loadCityLabelsState();
    const tempToggleInit = document.getElementById('tempLayerToggle');
    if (tempToggleInit) {
        tempLayerEnabled = tempToggleInit.checked;
    }
    await fetchAllWeather();
    if (geoJsonLayer) {
        geoJsonLayer.eachLayer(layer => {
            const w = getSafeWeatherData(layer.feature.properties.name);
            layer.setStyle(getFeatureStyle(w ? w.temp : 20, false));
        });
    }
    document.getElementById('dataStatus').textContent = "数据已同步";
    document.getElementById('dataStatus').style.color = "#a7f3d0"; 
    initTheme();
    initWallpaper();
};

// ==========================================
// 8. 主题切换功能
// ==========================================
let panelOpacity = 0.8;

function loadPanelOpacity() {
    const savedOpacity = localStorage.getItem('panelOpacity');
    if (savedOpacity !== null) {
        panelOpacity = parseFloat(savedOpacity);
    } else {
        panelOpacity = 0.8;
        savePanelOpacity(panelOpacity);
    }
    const opacitySlider = document.getElementById('opacitySlider');
    const opacityValue = document.getElementById('opacityValue');
    if (opacitySlider && opacityValue) {
        opacitySlider.value = Math.round(panelOpacity * 100);
        opacityValue.textContent = `${Math.round(panelOpacity * 100)}%`;
    }
    setPanelOpacity(panelOpacity);
}

function savePanelOpacity(opacity) {
    localStorage.setItem('panelOpacity', opacity.toString());
}

function setPanelOpacity(opacity) {
    const leftPanels = document.querySelectorAll('.left-panel .card');
    const rightPanels = document.querySelectorAll('.right-panel .card');
    const panels = [...leftPanels, ...rightPanels];
    panels.forEach(panel => {
        panel.style.backgroundColor = `rgba(255, 255, 255, ${opacity})`;
        const body = document.body;
        if (body.classList.contains('theme-girl')) {
            panel.style.backgroundColor = `rgba(255, 182, 193, ${opacity})`;
        } else if (body.classList.contains('theme-hard')) {
            panel.style.backgroundColor = `rgba(30, 30, 46, ${opacity})`;
        }
    });
}

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'normal';
    setTheme(savedTheme);
    const themeBtn = document.getElementById('themeBtn');
    const themeMenu = document.getElementById('themeMenu');
    themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themeMenu.style.display = themeMenu.style.display === 'block' ? 'none' : 'block';
    });
    document.addEventListener('click', () => {
        themeMenu.style.display = 'none';
    });
    const themeOptions = document.querySelectorAll('.theme-option[data-theme]');
    themeOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            const theme = option.getAttribute('data-theme');
            setTheme(theme);
            setPanelOpacity(panelOpacity);
            themeMenu.style.display = 'none';
        });
    });
    const opacitySlider = document.getElementById('opacitySlider');
    const opacityValue = document.getElementById('opacityValue');
    if (opacitySlider && opacityValue) {
        opacitySlider.value = Math.round(panelOpacity * 100);
        opacityValue.textContent = `${Math.round(panelOpacity * 100)}%`;
        opacitySlider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            panelOpacity = value / 100;
            opacityValue.textContent = `${value}%`;
            setPanelOpacity(panelOpacity);
            savePanelOpacity(panelOpacity);
        });
        opacitySlider.addEventListener('change', (e) => {
            const value = parseInt(e.target.value);
            panelOpacity = value / 100;
            opacityValue.textContent = `${value}%`;
            setPanelOpacity(panelOpacity);
            savePanelOpacity(panelOpacity);
        });
    }
    loadPanelOpacity();
}

function setTheme(theme) {
    document.body.classList.remove('theme-girl', 'theme-hard');
    if (theme !== 'normal') {
        document.body.classList.add(`theme-${theme}`);
    }
    localStorage.setItem('theme', theme);
}

// ==========================================
// 9. 自定义壁纸功能
// ==========================================
function initWallpaper() {
    const savedWallpaper = localStorage.getItem('wallpaper');
    const savedDynamicWallpaper = localStorage.getItem('dynamicWallpaper');
    if (savedWallpaper) {
        createWallpaper(savedWallpaper);
    } else if (savedDynamicWallpaper) {
        createDynamicWallpaper(JSON.parse(savedDynamicWallpaper));
    }
    const customWallpaperBtn = document.getElementById('customWallpaperBtn');
    const wallpaperInput = document.getElementById('wallpaperInput');
    customWallpaperBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        wallpaperInput.click();
    });
    wallpaperInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageData = event.target.result;
                createWallpaper(imageData);
                localStorage.setItem('wallpaper', imageData);
                localStorage.removeItem('dynamicWallpaper');
                document.getElementById('wallpaperControls').style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    });
    const dynamicWallpaperBtn = document.getElementById('dynamicWallpaperBtn');
    const dynamicWallpaperInput = document.getElementById('dynamicWallpaperInput');
    dynamicWallpaperBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dynamicWallpaperInput.click();
    });
    dynamicWallpaperInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const mediaData = event.target.result;
                const isVideo = file.type.startsWith('video/');
                const dynamicWallpaperData = {
                    data: mediaData,
                    type: isVideo ? 'video' : 'gif',
                    isPlaying: true,
                    isMuted: true
                };
                createDynamicWallpaper(dynamicWallpaperData);
                localStorage.setItem('dynamicWallpaper', JSON.stringify(dynamicWallpaperData));
                localStorage.removeItem('wallpaper');
                document.getElementById('wallpaperControls').style.display = 'flex';
            };
            reader.readAsDataURL(file);
        }
    });
    const playPauseBtn = document.getElementById('playPauseBtn');
    playPauseBtn.addEventListener('click', () => {
        const dynamicWallpaper = document.querySelector('.dynamic-wallpaper-container video') || document.querySelector('.dynamic-wallpaper-container img');
        if (dynamicWallpaper) {
            if (dynamicWallpaper.paused || dynamicWallpaper.ended) {
                dynamicWallpaper.play();
                playPauseBtn.textContent = '⏸️';
                updateDynamicWallpaperState(true);
            } else {
                dynamicWallpaper.pause();
                playPauseBtn.textContent = '▶️';
                updateDynamicWallpaperState(false);
            }
        }
    });
    const muteBtn = document.getElementById('muteBtn');
    muteBtn.addEventListener('click', () => {
        const video = document.querySelector('.dynamic-wallpaper-container video');
        if (video) {
            video.muted = !video.muted;
            muteBtn.textContent = video.muted ? '🔇' : '🔊';
            updateDynamicWallpaperMute(video.muted);
        }
    });
    const resetWallpaperBtn = document.getElementById('resetWallpaperBtn');
    resetWallpaperBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeWallpaper();
        localStorage.removeItem('wallpaper');
        localStorage.removeItem('dynamicWallpaper');
        document.getElementById('wallpaperControls').style.display = 'none';
    });
}

function createWallpaper(imageData) {
    removeWallpaper();
    const wallpaperContainer = document.createElement('div');
    wallpaperContainer.className = 'wallpaper-container';
    wallpaperContainer.style.backgroundImage = `url(${imageData})`;
    document.body.insertBefore(wallpaperContainer, document.body.firstChild);
}

function createDynamicWallpaper(data) {
    removeWallpaper();
    const dynamicWallpaperContainer = document.createElement('div');
    dynamicWallpaperContainer.className = 'dynamic-wallpaper-container';
    if (data.type === 'video') {
        const video = document.createElement('video');
        video.src = data.data;
        video.loop = true;
        video.autoplay = data.isPlaying;
        video.muted = data.isMuted;
        video.playsInline = true;
        dynamicWallpaperContainer.appendChild(video);
        document.getElementById('playPauseBtn').textContent = data.isPlaying ? '⏸️' : '▶️';
        document.getElementById('muteBtn').textContent = data.isMuted ? '🔇' : '🔊';
    } else {
        const img = document.createElement('img');
        img.src = data.data;
        dynamicWallpaperContainer.appendChild(img);
        document.getElementById('playPauseBtn').textContent = '⏸️';
        document.getElementById('muteBtn').textContent = '🔇';
    }
    document.body.insertBefore(dynamicWallpaperContainer, document.body.firstChild);
    document.getElementById('wallpaperControls').style.display = 'flex';
}

function removeWallpaper() {
    const existingWallpaper = document.querySelector('.wallpaper-container');
    if (existingWallpaper) existingWallpaper.remove();
    const existingDynamicWallpaper = document.querySelector('.dynamic-wallpaper-container');
    if (existingDynamicWallpaper) existingDynamicWallpaper.remove();
}

function updateDynamicWallpaperState(isPlaying) {
    const savedDynamicWallpaper = localStorage.getItem('dynamicWallpaper');
    if (savedDynamicWallpaper) {
        const dynamicWallpaperData = JSON.parse(savedDynamicWallpaper);
        dynamicWallpaperData.isPlaying = isPlaying;
        localStorage.setItem('dynamicWallpaper', JSON.stringify(dynamicWallpaperData));
    }
}

function updateDynamicWallpaperMute(isMuted) {
    const savedDynamicWallpaper = localStorage.getItem('dynamicWallpaper');
    if (savedDynamicWallpaper) {
        const dynamicWallpaperData = JSON.parse(savedDynamicWallpaper);
        dynamicWallpaperData.isMuted = isMuted;
        localStorage.setItem('dynamicWallpaper', JSON.stringify(dynamicWallpaperData));
    }
}

// ==========================================
// POI搜索功能（美食、景点）
// ==========================================

let poiCache = {};
const POI_CACHE_DURATION = 30 * 60 * 1000;
let lastPOICallTime = 0;
const POI_CALL_INTERVAL = 3000;
let poiMarkerCluster = null;
let poiMarkerList = [];

let isSearching = false;

const poiTypeMap = {
    food: { types: '餐饮服务', icon: '🍜', color: '#ef4444' },
    spots: { types: '旅游景点', icon: '🏞️', color: '#22c55e' },
    toilet: { types: '公共厕所', icon: '🚻', color: '#8b5cf6' },
    hotel: { types: '住宿服务', icon: '🏨', color: '#3b82f6' },
    gas: { types: '汽车服务', icon: '⛽', color: '#f59e0b' },
    parking: { types: '停车服务', icon: '🅿️', color: '#64748b' },
    bank: { types: '金融保险服务', icon: '🏦', color: '#059669' },
    hospital: { types: '医疗保健服务', icon: '🏥', color: '#ef4444' },
    shopping: { types: '购物服务', icon: '🛒', color: '#ec4899' }
};

async function searchPOI(keyword, type = 'food', radius = null) {
    const searchRadius = radius || 3000;
    const now = Date.now();
    
    const cacheKey = `${keyword}_${type}_${searchRadius}`;
    if (poiCache[cacheKey] && (now - poiCache[cacheKey].timestamp) < POI_CACHE_DURATION) {
        console.log('使用POI缓存数据');
        return { success: true, data: poiCache[cacheKey].data };
    }
    
    if (now - lastPOICallTime < POI_CALL_INTERVAL) {
        console.warn('POI搜索过于频繁，请稍后再试');
        return { success: false, message: '搜索过于频繁，请稍后再试' };
    }
    
    let location = keyword;
    
    if (!keyword.includes(',')) {
        const coordInfo = await getCoordinatesInfo(keyword);
        if (!coordInfo) {
            return { success: false, message: '无法解析地点，请输入更具体的地址' };
        }
        location = coordInfo.location;
    }
    
    lastPOICallTime = now;
    
    try {
        const typeConfig = poiTypeMap[type];
        const url = `https://restapi.amap.com/v3/place/around?key=${config.amapApiKey}&location=${location}&keywords=&types=${encodeURIComponent(typeConfig.types)}&radius=${searchRadius}&offset=25&page=1&extensions=all`;
        
        const res = await fetchWithTimeout(url);
        const data = await res.json();
        
        if (data.status === '1' && data.pois && data.pois.length > 0) {
            poiCache[cacheKey] = {
                data: data.pois,
                timestamp: Date.now()
            };
            return { success: true, data: data.pois };
        } else {
            return { success: false, message: '未找到相关商户信息' };
        }
    } catch (err) {
        console.error('POI搜索失败:', err);
        return { success: false, message: '搜索失败，请稍后重试' };
    }
}

async function searchPOIByLocation(lat, lng, type = 'food', radius = null) {
    const searchRadius = radius || 3000;
    const location = `${lng},${lat}`;
    const now = Date.now();
    
    const cacheKey = `latlng_${lat.toFixed(4)}_${lng.toFixed(4)}_${type}_${searchRadius}`;
    if (poiCache[cacheKey] && (now - poiCache[cacheKey].timestamp) < POI_CACHE_DURATION) {
        return { success: true, data: poiCache[cacheKey].data };
    }
    
    if (now - lastPOICallTime < POI_CALL_INTERVAL) {
        return { success: false, message: '搜索过于频繁，请稍后再试' };
    }
    
    lastPOICallTime = now;
    
    try {
        const typeConfig = poiTypeMap[type];
        const url = `https://restapi.amap.com/v3/place/around?key=${config.amapApiKey}&location=${location}&keywords=&types=${encodeURIComponent(typeConfig.types)}&radius=${searchRadius}&offset=25&page=1&extensions=all`;
        
        const res = await fetchWithTimeout(url);
        const data = await res.json();
        
        if (data.status === '1' && data.pois && data.pois.length > 0) {
            poiCache[cacheKey] = {
                data: data.pois,
                timestamp: Date.now()
            };
            return { success: true, data: data.pois };
        } else {
            return { success: false, message: '未找到相关结果' };
        }
    } catch (err) {
        console.error('POI搜索失败:', err);
        return { success: false, message: '搜索失败，请稍后重试' };
    }
}

async function getLocationInfo(lat, lng) {
    try {
        const res = await fetchWithTimeout(`https://restapi.amap.com/v3/geocode/regeo?location=${lng},${lat}&key=${config.amapApiKey}`);
        const data = await res.json();
        if (data.status === '1' && data.regeocode) {
            const addressComponent = data.regeocode.addressComponent;
            return {
                success: true,
                address: data.regeocode.formatted_address,
                city: addressComponent.city || addressComponent.province,
                district: addressComponent.district,
                adcode: addressComponent.adcode
            };
        }
        return { success: false };
    } catch (err) {
        console.error('获取位置信息失败:', err);
        return { success: false };
    }
}

async function getWeatherByLocation(lat, lng) {
    try {
        const geoRes = await fetchWithTimeout(`https://restapi.amap.com/v3/geocode/regeo?location=${lng},${lat}&key=${config.amapApiKey}`);
        const geoData = await geoRes.json();
        
        if (geoData.status === '1' && geoData.regeocode && geoData.regeocode.addressComponent) {
            const adcode = geoData.regeocode.addressComponent.adcode;
            
            const weatherRes = await fetchWithTimeout(`https://restapi.amap.com/v3/weather/weatherInfo?key=${config.amapApiKey}&city=${adcode}&extensions=base`);
            const data = await weatherRes.json();
            
            if (data.status === '1' && data.lives && data.lives.length > 0) {
                return { 
                    success: true, 
                    weather: data.lives[0],
                    adcode: adcode,
                    addressComponent: geoData.regeocode.addressComponent
                };
            }
        }
        return { success: false };
    } catch (err) {
        console.error('获取天气失败:', err);
        return { success: false };
    }
}

function showPOIMarkers(pois, type) {
    clearPOIMarkers();
    
    const typeConfig = poiTypeMap[type];
    
    // 创建点聚合组（高德原生风格：激进聚合，近距离自动合并）
    poiMarkerCluster = L.markerClusterGroup({
        maxClusterRadius: 50,
        spiderfyOnMaxZoom: true,
        spiderfyDistanceMultiplier: 3.0,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        disableClusteringAtZoom: 19,
        animateAddingMarkers: true,
        maxZoom: 19,
        chunkedLoading: true,
        spiderLegPolylineOptions: {
            weight: 2,
            color: typeConfig.color,
            opacity: 0.6
        },
        iconCreateFunction: function(cluster) {
            const count = cluster.getChildCount();
            let size = 'small';
            let bgColor = typeConfig.color;
            if (count >= 10) { size = 'large'; }
            else if (count >= 5) { size = 'medium'; }
            
            const sizeMap = { small: 32, medium: 40, large: 50 };
            const px = sizeMap[size];
            
            return L.divIcon({
                html: `<div style="
                    width: ${px}px;
                    height: ${px}px;
                    border-radius: 50%;
                    background: ${bgColor};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: ${size === 'small' ? '12px' : size === 'medium' ? '14px' : '16px'};
                    font-weight: bold;
                    box-shadow: 0 3px 12px rgba(0,0,0,0.4);
                    border: 3px solid rgba(255,255,255,0.8);
                ">${count}</div>`,
                className: 'cluster-icon',
                iconSize: [px, px],
                iconAnchor: [px/2, px/2]
            });
        }
    });
    
    // 清空并重建
    poiMarkerList = [];
    
    pois.forEach(poi => {
        const [lng, lat] = poi.location.split(',').map(Number);
        const icon = L.divIcon({
            html: `
                <div style="
                    width: 28px;
                    height: 28px;
                    border-radius: 50%;
                    background: ${typeConfig.color};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                    border: 2px solid white;
                    transition: transform 0.15s;
                "
                onmouseover="this.style.transform='scale(1.3)';this.style.zIndex='999'"
                onmouseout="this.style.transform='scale(1)';this.style.zIndex=''"
                >${typeConfig.icon}</div>
            `,
            className: 'poi-marker',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            popupAnchor: [0, -14]
        });
        
        const marker = L.marker([lat, lng], { icon: icon, zIndexOffset: 300 })
            .bindPopup(`
                <div style="padding: 10px; min-width: 180px;">
                    <div style="font-weight: bold; font-size: 14px; margin-bottom: 5px;">${typeConfig.icon} ${poi.name}</div>
                    <div style="font-size: 12px; color: #6b7280; margin-bottom: 3px;">📍 ${poi.address}</div>
                    ${poi.tel ? `<div style="font-size: 12px; color: #6b7280; margin-bottom: 3px;">📞 ${poi.tel}</div>` : ''}
                    ${poi.distance ? `<div style="font-size: 12px; color: #6b7280;">📏 距离: ${poi.distance}m</div>` : ''}
                </div>
            `);
        
        poiMarkerCluster.addLayer(marker);
        poiMarkerList.push(marker);
    });
    
    // 将聚合组添加到地图
    leafletMap.addLayer(poiMarkerCluster);
    
    document.getElementById('clearPOIMarkers').style.display = 'block';
    
    if (pois.length > 0) {
        const bounds = L.latLngBounds(pois.map(p => {
            const [lng, lat] = p.location.split(',').map(Number);
            return [lat, lng];
        }));
        leafletMap.fitBounds(bounds, { padding: [50, 50] });
    }
}

function clearPOIMarkers() {
    if (poiMarkerCluster) {
        leafletMap.removeLayer(poiMarkerCluster);
        poiMarkerCluster.clearLayers();
        poiMarkerCluster = null;
    }
    poiMarkerList = [];
    document.getElementById('clearPOIMarkers').style.display = 'none';
}

function renderPOIResults(pois, type) {
    const container = document.getElementById('poiResults');
    const typeConfig = poiTypeMap[type];
    
    if (!pois || pois.length === 0) {
        container.innerHTML = `<p style="font-size:13px; color:#6b7280; text-align:center; padding:20px;">未找到相关${type === 'food' ? '美食' : '景点'}</p>`;
        return;
    }
    
    container.innerHTML = `
        <div style="max-height: 400px; overflow-y: auto;">
            <div style="font-size:12px; color:#6b7280; margin-bottom:8px; padding:0 4px;">共找到 <b style="color:${typeConfig.color}">${pois.length}</b> 个结果</div>
            ${pois.map((poi, index) => `
                <div class="poi-item" data-index="${index}">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 20px;">${typeConfig.icon}</span>
                        <div style="flex: 1;">
                            <div style="font-weight: bold; font-size: 14px;">${poi.name}</div>
                            <div style="font-size: 12px; color: #6b7280;">${poi.address}</div>
                            ${poi.distance ? `<div style="font-size: 11px; color: #9ca3af;">距离: ${poi.distance}m</div>` : ''}
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    container.querySelectorAll('.poi-item').forEach((item, index) => {
        item.addEventListener('click', () => {
            const poi = pois[index];
            const [lng, lat] = poi.location.split(',').map(Number);
            
            if (poiMarkerCluster && poiMarkerList[index]) {
                const marker = poiMarkerList[index];
                
                // 找到该标记所属的聚合簇，触发蜘蛛网状展开（推开周围标记）
                const parentCluster = poiMarkerCluster.getVisibleParent(marker);
                if (parentCluster) {
                    parentCluster.spiderfy();
                }
                
                // 延迟飞至标记位置并打开弹窗
                setTimeout(function() {
                    leafletMap.flyTo([lat, lng], Math.max(leafletMap.getZoom(), 17), {
                        duration: 0.6
                    });
                    setTimeout(function() {
                        marker.openPopup();
                    }, 700);
                }, 300);
            } else {
                leafletMap.setView([lat, lng], 18);
            }
        });
    });
}

let activePoiType = 'food';

function showPoiTypePopup(x, y, lat, lng, keyword) {
    const existing = document.querySelector('.poi-type-popup');
    if (existing) existing.remove();

    const popup = document.createElement('div');
    popup.className = 'poi-type-popup';
    popup.style.cssText = `
        position: absolute; left: ${x}px; top: ${y}px; z-index: 1000;
        background: rgba(255,255,255,0.95); backdrop-filter: blur(12px);
        border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.18);
        padding: 12px; display: flex; flex-wrap: wrap; gap: 6px;
        max-width: 300px; border: 1px solid rgba(0,0,0,0.08);
    `;

    const types = [
        { key: 'food', icon: '🍜', label: '美食' },
        { key: 'spots', icon: '🏞️', label: '景点' },
        { key: 'hotel', icon: '🏨', label: '酒店' },
        { key: 'toilet', icon: '🚻', label: '厕所' },
        { key: 'parking', icon: '🅿️', label: '停车' },
        { key: 'gas', icon: '⛽', label: '加油' },
        { key: 'hospital', icon: '🏥', label: '医院' },
        { key: 'bank', icon: '🏦', label: '银行' },
        { key: 'shopping', icon: '🛒', label: '购物' }
    ];

    types.forEach(t => {
        const btn = document.createElement('button');
        btn.textContent = t.icon + ' ' + t.label;
        btn.style.cssText = `
            padding: 6px 12px; border-radius: 8px; border: 1.5px solid #e5e7eb;
            background: ${activePoiType === t.key ? '#eff6ff' : '#fff'};
            cursor: pointer; font-size: 12px; white-space: nowrap;
            transition: all 0.15s;
        `;
        btn.onmouseenter = () => { btn.style.background = '#eff6ff'; btn.style.borderColor = '#3b82f6'; };
        btn.onmouseleave = () => { btn.style.background = activePoiType === t.key ? '#eff6ff' : '#fff'; btn.style.borderColor = '#e5e7eb'; };
        btn.onclick = async () => {
            popup.remove();
            activePoiType = t.key;
            const resultsContainer = document.getElementById('poiResults');
            resultsContainer.innerHTML = `<p style="text-align:center; padding:20px; color:#3b82f6;">🔍 正在搜索周边${t.label}...</p>`;

            let result;
            if (keyword) {
                result = await searchPOI(keyword, t.key);
            } else {
                result = await searchPOIByLocation(lat, lng, t.key);
            }

            if (result.success) {
                renderPOIResults(result.data, t.key);
                showPOIMarkers(result.data, t.key);
            } else {
                resultsContainer.innerHTML = `<p style="font-size:13px; color:#ef4444; text-align:center; padding:20px;">${result.message}</p>`;
            }
        };
        popup.appendChild(btn);
    });

    document.body.appendChild(popup);

    const closePopup = (e) => {
        if (!popup.contains(e.target)) {
            popup.remove();
            document.removeEventListener('click', closePopup);
        }
    };
    setTimeout(() => document.addEventListener('click', closePopup), 0);
}

function initPOISearch() {
    document.getElementById('searchPOI').addEventListener('click', async () => {
        const keyword = document.getElementById('poiSearchInput').value.trim();
        if (!keyword) {
            alert('请输入搜索地点');
            return;
        }
        const btnRect = document.getElementById('searchPOI').getBoundingClientRect();
        showPoiTypePopup(btnRect.left, btnRect.bottom + 4, null, null, keyword);
    });

    document.getElementById('clearPOIMarkers').addEventListener('click', () => {
        clearPOIMarkers();
        document.getElementById('poiResults').innerHTML = `<p style="font-size:13px; color:#6b7280; text-align:center; padding:20px;">双击地图任意位置，选择类型后搜索周边设施<br>或在搜索框中输入地点名称搜索</p>`;
    });

    document.getElementById('poiSearchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('searchPOI').click();
        }
    });

    leafletMap.on('dblclick', function(e) {
        if (isSearching) return;
        const { lat, lng } = e.latlng;
        const mapContainer = document.getElementById('map');
        const mapRect = mapContainer.getBoundingClientRect();
        const point = leafletMap.latLngToContainerPoint([lat, lng]);
        const px = mapRect.left + point.x;
        const py = mapRect.top + point.y;
        showPoiTypePopup(px, py, lat, lng, null);
    });
}

// ==========================================
// 节庆天气模块（云南特色节庆+天气预报+出行建议）
// ==========================================

const festivalData = [
    {
        name: '泼水节',
        icon: '💦',
        date: '2026-04-13',
        endDate: '2026-04-15',
        cities: [{ name: '西双版纳', adcode: '532800' }, { name: '德宏', adcode: '533100' }],
        tips: {
            '晴': '泼水节阳光正好，尽情泼水但别忘了防晒霜和墨镜',
            '多云': '泼水节多云天很适合户外，建议带换洗衣物和防水袋',
            '阴': '阴天泼水也别有乐趣，注意保暖，准备干毛巾和姜茶',
            '雨': '下雨天泼水更带劲，但注意防滑，带雨衣和防水手机套',
            '雪': '气温较低不建议长时间泼水，注意保暖防感冒'
        }
    },
    {
        name: '火把节',
        icon: '🔥',
        date: '2026-08-06',
        endDate: '2026-08-08',
        cities: [{ name: '楚雄', adcode: '532300' }, { name: '大理', adcode: '532900' }],
        tips: {
            '晴': '火把节天干物燥，注意用火安全，备好饮用水',
            '多云': '火把节多云天气适宜，火焰映云格外壮观',
            '阴': '阴天火把更显明亮，建议穿长袖防虫咬',
            '雨': '下雨可能影响火把点燃，建议关注实时天气，备雨具',
            '雪': '气温低注意保暖，篝火晚会需远离易燃物'
        }
    },
    {
        name: '三月街',
        icon: '🎪',
        date: '2026-05-01',
        endDate: '2026-05-07',
        cities: [{ name: '大理', adcode: '532900' }],
        tips: {
            '晴': '三月街晴天热闹非凡，注意防晒和补水',
            '多云': '多云天气逛三月街最舒服，带上相机记录白族风情',
            '阴': '阴天不影响赶集，带把伞以防万一',
            '雨': '雨天三月街别有韵味，穿防滑鞋，带雨具',
            '雪': '天气较冷，多穿衣物，注意路面湿滑'
        }
    },
    {
        name: '花脸节',
        icon: '🎭',
        date: '2026-02-18',
        endDate: '2026-02-20',
        cities: [{ name: '文山', adcode: '532600' }],
        tips: {
            '晴': '花脸节晴天气氛最嗨，准备好旧衣服尽情狂欢',
            '多云': '多云天适合抹花脸，带换洗衣物',
            '阴': '阴天花脸节热度不减，注意保暖',
            '雨': '雨天抹花脸更有趣，但注意防滑保暖',
            '雪': '天气寒冷，活动结束后及时保暖更衣'
        }
    },
    {
        name: '石林火把狂欢节',
        icon: '🏔️',
        date: '2026-08-01',
        endDate: '2026-08-03',
        cities: [{ name: '昆明', adcode: '530100' }],
        tips: {
            '晴': '石林晴天火把壮观，注意防晒和防火安全',
            '多云': '多云天石林火把最出片，带上相机',
            '阴': '阴天不影响狂欢，穿长袖防蚊虫',
            '雨': '关注天气变化，雨天火把活动可能调整',
            '雪': '注意保暖，石林夜间温度较低'
        }
    }
];

function getWeatherTip(weather, festival) {
    if (!weather) return '等待天气数据中...';
    const weatherText = weather.weather || '';
    const temp = parseFloat(weather.temperature) || 20;
    
    // 拼接天气关键词
    let baseTip = '';
    if (weatherText.includes('晴')) baseTip = festival.tips['晴'] || festival.tips['多云'];
    else if (weatherText.includes('雨')) baseTip = festival.tips['雨'] || '建议携带雨具';
    else if (weatherText.includes('雪')) baseTip = festival.tips['雪'] || '注意保暖防寒';
    else if (weatherText.includes('阴')) baseTip = festival.tips['阴'] || '天气较凉注意添衣';
    else if (weatherText.includes('云')) baseTip = festival.tips['多云'] || '天气不错，适宜出行';
    else baseTip = `当日气温${temp}℃，祝${festival.name}玩得开心！`;
    
    // 附上温度信息
    return `${baseTip}（当前${weatherText}，${temp}℃）`;
}

function getFestivalStatus(festival) {
    const now = new Date();
    const start = new Date(festival.date);
    const end = new Date(festival.endDate);
    const endOfDay = new Date(end); endOfDay.setHours(23, 59, 59, 999);
    
    if (now >= start && now <= endOfDay) return 'ongoing';
    if (now < start) {
        const diffDays = Math.ceil((start - now) / (1000 * 60 * 60 * 24));
        return { status: 'upcoming', days: diffDays };
    }
    return 'past';
}

async function loadFestivalWeather() {
    const container = document.getElementById('festivalBody');
    if (!container) return;
    
    try {
        // 为每个节庆的主城市获取天气
        const festivalPromises = festivalData.map(async (festival) => {
            const mainCity = festival.cities[0];
            try {
                const res = await fetchWithTimeout(
                    `https://restapi.amap.com/v3/weather/weatherInfo?key=${config.amapApiKey}&city=${mainCity.adcode}&extensions=base`
                );
                const data = await res.json();
                if (data.status === '1' && data.lives && data.lives.length > 0) {
                    return { ...festival, weather: data.lives[0] };
                }
            } catch (e) { console.warn(`获取${festival.name}天气失败:`, e); }
            return { ...festival, weather: null };
        });
        
        const festivalsWithWeather = await Promise.all(festivalPromises);
        renderFestivalPanel(festivalsWithWeather);
    } catch (err) {
        console.error('节庆天气加载失败:', err);
        container.innerHTML = '<p style="text-align:center;color:#9ca3af;font-size:12px;padding:15px;">节庆天气加载失败</p>';
    }
}

function renderFestivalPanel(festivals) {
    const container = document.getElementById('festivalBody');
    if (!container) return;
    
    const now = new Date();
    
    // 标注进行中和即将到来的
    const rendered = festivals.map(f => {
        const status = getFestivalStatus(f);
        return { ...f, statusObj: status };
    })
    // 进行中 > 即将到来 > 已过
    .sort((a, b) => {
        const order = { ongoing: 0, upcoming: 1, past: 2 };
        const sa = typeof a.statusObj === 'object' ? (a.statusObj.status || 'upcoming') : (a.statusObj || 'past');
        const sb = typeof b.statusObj === 'object' ? (b.statusObj.status || 'upcoming') : (b.statusObj || 'past');
        return (order[sa] || 2) - (order[sb] || 2);
    });
    
    container.innerHTML = rendered.map(f => {
        const status = f.statusObj;
        let statusClass, statusText;
        if (status === 'ongoing') { statusClass = 'festival-ongoing'; statusText = '进行中'; }
        else if (typeof status === 'object' && status.status === 'upcoming') { statusClass = 'festival-upcoming'; statusText = `${status.days}天后`; }
        else { statusClass = 'festival-past'; statusText = '已结束'; }
        
        const w = f.weather;
        const weatherInfo = w ? `${w.weather} ${w.temperature}℃` : '暂无数据';
        const tip = getWeatherTip(w, f);
        const cities = f.cities.map(c => c.name).join('、');
        
        return `
        <div class="festival-item ${statusClass}" style="border-left-color: ${status === 'ongoing' ? '#22c55e' : typeof status === 'object' ? '#f59e0b' : '#d1d5db'}">
            <div class="festival-header">
                <span class="festival-name">${f.icon} ${f.name}</span>
                <span class="festival-countdown">${statusText}</span>
            </div>
            <div class="festival-date">📅 ${f.date} ~ ${f.endDate}</div>
            <div class="festival-city">📍 ${cities}</div>
            <div class="festival-weather-row">
                <span>🌤️ ${weatherInfo}</span>
            </div>
            <div class="festival-tip">💡 ${tip}</div>
        </div>`;
    }).join('');
}

let reviewMode = false;

// ==========================================
// AI 智能旅行计划生成器
// ==========================================
let itineraryMarkers = [];
let itineraryCollapsed = false;

// 云南热门景点预设（按城市）
const cityAttractions = {
    "昆明市": ["石林风景区", "滇池海埂公园", "翠湖公园", "云南民族村", "西山龙门", "斗南花市", "官渡古镇", "金马碧鸡坊"],
    "大理白族自治州": ["大理古城", "洱海", "喜洲古镇", "双廊古镇", "崇圣寺三塔", "苍山", "蝴蝶泉", "沙溪古镇"],
    "丽江市": ["丽江古城", "玉龙雪山", "蓝月谷", "束河古镇", "白沙古镇", "拉市海", "泸沽湖", "虎跳峡"],
    "西双版纳傣族自治州": ["告庄西双景", "中科院植物园", "野象谷", "曼听公园", "星光夜市", "傣族园", "望天树景区"],
    "迪庆藏族自治州": ["松赞林寺", "普达措国家公园", "梅里雪山", "独克宗古城", "纳帕海", "虎跳峡"],
    "红河哈尼族彝族自治州": ["元阳梯田", "建水古城", "朱家花园", "建水文庙", "蒙自碧色寨", "弥勒东风韵"],
    "普洱市": ["景迈山古茶林", "普洱国家公园", "茶马古道", "那柯里茶马驿站", "中华普洱茶博览苑"],
    "保山市": ["腾冲热海", "和顺古镇", "火山地热公园", "北海湿地", "国殇墓园"],
    "曲靖市": ["罗平油菜花海", "九龙瀑布群", "大海草山", "凤凰谷", "珠江源"],
    "玉溪市": ["抚仙湖", "澄江化石地", "红塔山", "聂耳音乐广场", "禄充风景区"],
    "楚雄彝族自治州": ["世界恐龙谷", "元谋土林", "彝人古镇", "黑井古镇", "紫溪山"],
    "昭通市": ["大山包", "鸡公山峡谷", "黄连河瀑布群", "豆沙关"],
    "文山壮族苗族自治州": ["普者黑", "坝美世外桃源", "老山风景区", "砚山浴仙湖"],
    "临沧市": ["翁丁佤寨", "沧源崖画", "大雪山", "五老山森林公园"],
    "怒江傈僳族自治州": ["丙中洛", "怒江第一湾", "独龙江", "石月亮", "老姆登"],
    "德宏傣族景颇族自治州": ["瑞丽姐告", "一寨两国", "莫里热带雨林", "勐巴娜西珍奇园"]
};

// 天气分组
function getWeatherGroup(weatherText) {
    if (weatherText.includes('雨')) return 'rain';
    if (weatherText.includes('晴')) return 'sunny';
    return 'cloudy';
}

// 获取未来多天预报
async function getMultiDayForecast(adcode, days) {
    try {
        const res = await fetchWithTimeout(
            `https://restapi.amap.com/v3/weather/weatherInfo?key=${config.amapApiKey}&city=${adcode}&extensions=all`
        );
        const data = await res.json();
        if (data.status === '1' && data.forecasts.length > 0) {
            return data.forecasts[0].casts.slice(0, days);
        }
        return [];
    } catch (err) {
        console.warn('获取多日预报失败:', err);
        return [];
    }
}

// 生成 AI 旅行计划
async function generateItinerary() {
    const citySelect = document.getElementById('itineraryCitySelect');
    const daysSelect = document.getElementById('itineraryDaysSelect');
    const resultDiv = document.getElementById('itineraryResult');
    const genBtn = document.getElementById('generateItineraryBtn');

    if (!citySelect.value) {
        alert('请先选择目的地城市');
        return;
    }

    const city = citySelect.value;
    const days = parseInt(daysSelect.value);
    const configItem = yunnanConfig.find(c => c.standardName === city);
    
    genBtn.disabled = true;
    genBtn.textContent = '⏳ AI 正在智能规划中...';
    resultDiv.innerHTML = `
        <div class="itinerary-loading">
            <div class="itinerary-spinner"></div>
            <p style="font-size:13px; color:#7c3aed;">🤖 AI 正在分析 ${city} 未来${days}天天气<br>为你规划最佳行程...</p>
        </div>
    `;

    try {
        // 获取天气预报
        let forecasts = [];
        if (configItem) {
            forecasts = await getMultiDayForecast(configItem.queryAdcode, days);
        }

        // 获取当前天气
        const currentWeather = weatherData[city] || { temp: '20', text: '晴', humidity: '50' };

        // 景点列表
        const attractions = cityAttractions[city] || ['当地热门景点', '特色街区', '自然风光', '美食探店'];

        // 构建 AI prompt
        let forecastInfo = '';
        if (forecasts.length > 0) {
            forecastInfo = '未来天气：\n' + forecasts.map((f, i) =>
                `第${i + 1}天(${f.date})：白天${f.dayweather} ${f.daytemp}℃ / 夜间${f.nightweather} ${f.nighttemp}℃`
            ).join('\n');
        } else {
            forecastInfo = `当前天气：${currentWeather.text}，温度${currentWeather.temp}℃`;
        }

        const season = getCurrentSeason();
        const attractionList = attractions.slice(0, 10).join('、');

        const systemPrompt = `你是云南资深旅游规划师。必须严格输出JSON格式的旅行计划，不要任何额外文字。

规则：
1. 根据每天的天气预报智能安排活动（雨天安排室内/古镇，晴天安排户外/自然风光）
2. 每天分为上午、下午、晚上三个时段
3. 每个时段推荐1-2个合适的景点/活动
4. 每天给出一个天气提示（如带伞、防晒、保暖等）
5. 景点从列表中选，也可合理添加
6. 行程要符合逻辑（同区域景点放一起）

输出格式（纯JSON）：
{
  "summary": "一句话总结这次旅行",
  "days": [{
    "day": 1,
    "date": "日期",
    "weather": "天气描述",
    "weatherIcon": "☀️/🌧️/☁️",
    "morning": "上午行程",
    "afternoon": "下午行程",
    "evening": "晚上行程",
    "tip": "今日天气提示"
  }]
}`;

        const userPrompt = `城市：${city}
天数：${days}天
季节：${season}
${forecastInfo}
可用景点：${attractionList}
当前温度：${currentWeather.temp}℃

请生成${days}天的 ${city} 旅行计划。`;

        const apiKey = config.qwenApiKey;
        const response = await fetchWithTimeout(
            "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
            {
                method: 'POST',
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    "model": "qwen-plus",
                    "messages": [
                        { "role": "system", "content": systemPrompt },
                        { "role": "user", "content": userPrompt }
                    ],
                    "temperature": 0.7,
                    "max_tokens": 2000
                })
            },
            20000
        );

        const resJson = await response.json();

        if (resJson.choices && resJson.choices.length > 0) {
            const content = resJson.choices[0].message.content.trim();
            // 尝试解析 JSON
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const plan = JSON.parse(jsonMatch[0]);
                renderItinerary(plan, forecasts);
                if (document.getElementById('itineraryMapToggle').checked) {
                    showItineraryOnMap(city, plan);
                }
            } else {
                throw new Error('AI返回格式异常');
            }
        } else {
            throw new Error(resJson.error?.message || 'API调用失败');
        }

    } catch (err) {
        console.error('生成旅行计划失败:', err);
        resultDiv.innerHTML = `
            <p style="color:#ef4444; text-align:center; padding:20px;">
                ❌ 生成失败：${err.message}<br>
                <button onclick="generateItinerary()" style="margin-top:10px; padding:6px 16px; border-radius:6px; border:1px solid #ef4444; color:#ef4444; background:white; cursor:pointer;">🔄 重试</button>
            </p>
        `;
    } finally {
        genBtn.disabled = false;
        genBtn.textContent = '✨ AI 智能生成旅行计划';
    }
}

// 渲染行程到面板
function renderItinerary(plan, forecasts) {
    const resultDiv = document.getElementById('itineraryResult');

    let html = '';
    if (plan.summary) {
        html += `<div style="background:linear-gradient(135deg, #ede9fe, #ddd6fe); border-radius:10px; padding:10px 12px; margin-bottom:12px; font-size:13px; color:#5b21b6; font-weight:bold;">📋 ${plan.summary}</div>`;
    }

    plan.days.forEach((day, idx) => {
        const dayWeather = forecasts && forecasts[idx] ? forecasts[idx] : null;
        const weatherText = dayWeather
            ? `${dayWeather.dayweather} ${dayWeather.nighttemp}~${dayWeather.daytemp}℃`
            : (day.weather || '');
        const weatherIcon = day.weatherIcon || (dayWeather && dayWeather.dayweather.includes('雨') ? '🌧️' : dayWeather && dayWeather.dayweather.includes('晴') ? '☀️' : '☁️');
        const weatherClass = getWeatherGroup(weatherText);
        const dateStr = day.date || (dayWeather ? dayWeather.date : `第${day.day}天`);

        html += `
        <div class="itinerary-day-card">
            <div class="itinerary-day-header">
                <span class="itinerary-day-title">📍 第${day.day}天 · ${dateStr}</span>
                <span class="itinerary-day-weather ${weatherClass}">${weatherIcon} ${weatherText}</span>
            </div>
            <div class="itinerary-time-block">
                <div class="itinerary-time-label">🌅 上午</div>
                <div>${day.morning || '自由探索当地特色'}</div>
            </div>
            <div class="itinerary-time-block">
                <div class="itinerary-time-label">☀️ 下午</div>
                <div>${day.afternoon || '游览核心景点'}</div>
            </div>
            <div class="itinerary-time-block">
                <div class="itinerary-time-label">🌙 晚上</div>
                <div>${day.evening || '体验夜市美食'}</div>
            </div>
            <div class="itinerary-tip">
                <span class="itinerary-tip-icon">⚠️</span>${day.tip || '根据天气情况合理安排行程'}
            </div>
        </div>`;
    });

    resultDiv.innerHTML = html;
}

// 在地图上显示行程标记
function showItineraryOnMap(city, plan) {
    clearItineraryMarkers();
    const configItem = yunnanConfig.find(c => c.standardName === city);
    const cityCenter = configItem ? configItem.center : [25.0, 102.7];

    // 把视野移到城市
    leafletMap.setView(cityCenter, configItem ? 10 : 8, { animate: true });

    // 以城市为中心，生成周边行程标记点
    const offsets = [
        [0, 0],       // 中心
        [0.05, 0.08], [0.08, -0.05], [-0.06, 0.07],
        [-0.04, -0.09], [0.1, 0.03], [-0.09, 0.02],
        [0.02, -0.07], [-0.07, -0.04], [0.07, 0.06],
        [-0.03, 0.05], [0.05, -0.03], [-0.08, 0.04],
        [0.04, 0.02], [-0.05, -0.06], [0.06, -0.08]
    ];
    const colors = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6'];

    plan.days.forEach((day, dayIdx) => {
        const color = colors[dayIdx % colors.length];
        const dayMarkers = [];

        // 上午点
        const amPos = [
            cityCenter[0] + offsets[dayIdx * 3][0],
            cityCenter[1] + offsets[dayIdx * 3][1]
        ];
        // 下午点
        const pmPos = [
            cityCenter[0] + offsets[dayIdx * 3 + 1][0],
            cityCenter[1] + offsets[dayIdx * 3 + 1][1]
        ];
        // 晚上点
        const evPos = [
            cityCenter[0] + offsets[dayIdx * 3 + 2][0],
            cityCenter[1] + offsets[dayIdx * 3 + 2][1]
        ];

        const times = [
            { pos: amPos, label: '上午', icon: '🌅' },
            { pos: pmPos, label: '下午', icon: '☀️' },
            { pos: evPos, label: '晚上', icon: '🌙' }
        ];

        times.forEach((t, i) => {
            const num = dayIdx * 3 + i + 1;
            const marker = L.marker(t.pos, {
                icon: L.divIcon({
                    html: `<div class="itinerary-spot-marker" style="background:${color};">${num}</div>`,
                    className: 'itinerary-spot-marker-container',
                    iconSize: [28, 28],
                    iconAnchor: [14, 14]
                })
            }).addTo(leafletMap);

            marker.bindTooltip(
                `<b>第${day.day}天 ${t.label}</b><br>${t.label === '上午' ? day.morning : t.label === '下午' ? day.afternoon : day.evening}`,
                { direction: 'top', offset: [0, -5] }
            );

            dayMarkers.push(marker);
        });

        // 连线（同一天的三个时段）
        if (dayMarkers.length >= 2) {
            const line = L.polyline(
                dayMarkers.map(m => m.getLatLng()),
                { color: color, weight: 2, opacity: 0.6, dashArray: '8, 4' }
            ).addTo(leafletMap);
            itineraryMarkers.push(line);
        }

        itineraryMarkers.push(...dayMarkers);
    });

    // 显示清除按钮
    const clearBtn = document.getElementById('clearItineraryMarkers');
    if (clearBtn) clearBtn.style.display = '';
}

function clearItineraryMarkers() {
    itineraryMarkers.forEach(m => {
        if (leafletMap.hasLayer(m)) leafletMap.removeLayer(m);
    });
    itineraryMarkers = [];
    const clearBtn = document.getElementById('clearItineraryMarkers');
    if (clearBtn) clearBtn.style.display = 'none';
}

// 初始化城市下拉列表
function initItineraryCitySelect() {
    const select = document.getElementById('itineraryCitySelect');
    if (!select) return;
    select.innerHTML = '<option value="">选择城市</option>';
    yunnanConfig.forEach(item => {
        const option = document.createElement('option');
        option.value = item.standardName;
        option.textContent = item.shortName + ' ←推荐热门🔥';
        select.appendChild(option);
    });
}

// ==========================================
// DOM 初始化
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    initPOISearch();
    loadFestivalWeather();
    loadIsotherms();

    // 分层设色开关（与温度填色互斥）
    const isothermToggle = document.getElementById('isothermToggle');
    if (isothermToggle) {
        isothermToggle.addEventListener('change', function() {
            isothermEnabled = this.checked;
            // ★ 互斥：开启分层设色时，自动关闭温度填色
            if (isothermEnabled) {
                const tempToggle = document.getElementById('tempLayerToggle');
                if (tempToggle && tempToggle.checked) {
                    tempToggle.checked = false;
                    tempLayerEnabled = false;
                    updateTempLayerVisibility();
                }
            }
            toggleIsotherm();
        });
    }

    // 分层设色透明度
    const isothermOpacitySlider = document.getElementById('isothermOpacitySlider');
    if (isothermOpacitySlider) {
        isothermOpacitySlider.addEventListener('input', function() {
            isothermOpacity = this.value / 100;
            updateIsothermOpacity();
        });
    }

    // 节庆天气折叠切换
    const festivalToggle = document.getElementById('festivalToggle');
    const festivalBody = document.getElementById('festivalBody');
    const festivalIcon = document.getElementById('festivalToggleIcon');
    if (festivalToggle && festivalBody) {
        festivalToggle.addEventListener('click', () => {
            const collapsed = festivalBody.style.display === 'none';
            festivalBody.style.display = collapsed ? 'block' : 'none';
            festivalIcon.textContent = collapsed ? '▲' : '▼';
        });
    }

    const tempToggle = document.getElementById('tempLayerToggle');
    if (tempToggle) {
        tempLayerEnabled = tempToggle.checked;
        tempToggle.addEventListener('change', function() {
            tempLayerEnabled = this.checked;
            // ★ 互斥：开启温度填色时，自动关闭分层设色
            if (tempLayerEnabled) {
                const isothermToggle = document.getElementById('isothermToggle');
                if (isothermToggle && isothermToggle.checked) {
                    isothermToggle.checked = false;
                    isothermEnabled = false;
                    toggleIsotherm();
                }
            }
            updateTempLayerVisibility();
        });
    }

    const loginBtn = document.getElementById('loginBtn');
    const userInfo = document.getElementById('userInfo');
    const userName = document.getElementById('userName');
    const logoutBtn = document.getElementById('logoutBtn');

    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            const name = prompt('请输入用户名：', '游客' + Math.floor(Math.random() * 1000));
            if (name && name.trim()) {
                userName.textContent = name.trim();
                loginBtn.style.display = 'none';
                userInfo.style.display = 'flex';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            loginBtn.style.display = '';
            userInfo.style.display = 'none';
            userName.textContent = '游客';
        });
    }

    const reviewToggleBtn = document.getElementById('reviewToggleBtn');
    const normalPanels = document.getElementById('normalPanels');
    const reviewPanel = document.getElementById('reviewPanel');

    if (reviewToggleBtn) {
        reviewToggleBtn.addEventListener('click', () => {
            reviewMode = !reviewMode;
            if (reviewMode) {
                normalPanels.style.display = 'none';
                reviewPanel.style.display = '';
                reviewToggleBtn.textContent = '📍 返回';
                reviewToggleBtn.style.background = '#10b981';
            } else {
                normalPanels.style.display = '';
                reviewPanel.style.display = 'none';
                reviewToggleBtn.textContent = '💬 评论';
                reviewToggleBtn.style.background = '';
            }
        });
    }

    // 评论表单交互
    let selectedRating = 0;
    let selectedTag = '推荐';
    const stars = document.querySelectorAll('.star');
    const tagOptions = document.querySelectorAll('.review-tag-option');

    stars.forEach(star => {
        star.addEventListener('click', function() {
            selectedRating = parseInt(this.dataset.rating);
            stars.forEach(s => { s.textContent = '☆'; s.classList.remove('selected'); });
            for (let i = 0; i < selectedRating; i++) {
                stars[i].textContent = '★';
                stars[i].classList.add('selected');
            }
        });
        star.addEventListener('mouseenter', function() {
            const r = parseInt(this.dataset.rating);
            stars.forEach((s, i) => { if (i < r) s.textContent = '★'; else s.textContent = '☆'; });
        });
        star.addEventListener('mouseleave', function() {
            stars.forEach((s, i) => {
                if (i < selectedRating) { s.textContent = '★'; s.classList.add('selected'); }
                else { s.textContent = '☆'; s.classList.remove('selected'); }
            });
        });
    });

    tagOptions.forEach(btn => {
        btn.addEventListener('click', function() {
            tagOptions.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedTag = this.dataset.tag;
        });
    });

    document.getElementById('submitReviewBtn').addEventListener('click', () => {
        const cityNameEl = document.getElementById('reviewCityName');
        const text = document.getElementById('reviewTextInput').value.trim();
        const cityMatch = cityNameEl.textContent.match(/📍 (.+?) —/);
        const cityKey = cityMatch ? cityMatch[1] : null;

        if (!cityKey) {
            alert('请先点击地图上的地州市选择评论对象');
            return;
        }
        if (selectedRating === 0) {
            alert('请选择评分');
            return;
        }
        if (!text) {
            alert('请输入评价内容');
            return;
        }

        const loginBtn = document.getElementById('loginBtn');
        const reviewerName = loginBtn.style.display === 'none'
            ? document.getElementById('userName').textContent
            : '匿名游客';

        const now = new Date();
        const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        const rating = selectedTag === '推荐' ? Math.max(selectedRating, 3) : Math.min(selectedRating, 2);

        const newReview = {
            user: reviewerName,
            rating: rating,
            text: text,
            time: timeStr
        };

        if (!reviewData[cityKey]) {
            reviewData[cityKey] = [];
        }
        reviewData[cityKey].unshift(newReview);

        // 刷新评论展示
        const cityNameText = cityNameEl.textContent.replace('📍 ', '').replace(/ —.*/, '');
        showReviews(cityNameText);

        // 清空表单
        document.getElementById('reviewTextInput').value = '';
        selectedRating = 0;
        stars.forEach(s => { s.textContent = '☆'; s.classList.remove('selected'); });
        tagOptions.forEach(b => b.classList.remove('active'));
        tagOptions[0].classList.add('active');
        selectedTag = '推荐';
    });

    // AI 智能旅行计划 - 初始化与事件绑定
    initItineraryCitySelect();

    const itineraryToggle = document.getElementById('itineraryToggle');
    const itineraryBody = document.getElementById('itineraryBody');
    const itineraryIcon = document.getElementById('itineraryToggleIcon');
    if (itineraryToggle && itineraryBody) {
        itineraryToggle.addEventListener('click', () => {
            itineraryCollapsed = !itineraryCollapsed;
            itineraryBody.style.display = itineraryCollapsed ? 'none' : 'block';
            itineraryIcon.textContent = itineraryCollapsed ? '▼' : '▲';
        });
    }

    const genBtn = document.getElementById('generateItineraryBtn');
    if (genBtn) {
        genBtn.addEventListener('click', generateItinerary);
    }

    const clearBtn = document.getElementById('clearItineraryMarkers');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            clearItineraryMarkers();
            clearBtn.style.display = 'none';
        });
    }
});