``javascript
// ==================== 配置区域（必须修改！） ====================

/**
 * ⚠️ 重要：需要修改以下配置才能正常使用！
 * 
 * 1. API_URL：你的智能体API地址
 *    - 这个地址在你部署智能体后会获得
 *    - 格式类似：https://xxxxx.coze.cn/api/stream_run
 * 
 * 2. YIBAN_APP_ID：易班应用的AppID
 *    - 在易班开发者中心创建应用后获得
 * 
 * 3. YIBAN_APP_SECRET：易班应用的AppSecret
 *    - 在易班开发者中心创建应用后获得
 */
const CONFIG = {
    // TODO: 替换为你的实际API地址
    API_URL: 'https://e1571619-7413-4a5c-9cc3-c22e28b6885c.dev.coze.site/stream_run',
    
    // TODO: 替换为你的易班AppID
    YIBAN_APP_ID: '8390406f7e1a5f39',
    
    // TODO: 替换为你的易班AppSecret
    YIBAN_APP_SECRET: '289557800f066d27ecb706da2798218b'
};

// ==================== 全局变量 ====================

let currentUserId = '';          // 当前用户ID
let currentSessionId = '';       // 当前会话ID
let selectedMood = 5;            // 选中的心情（默认5分，最高分）
let isYibanEnvironment = false;  // 是否在易班APP环境中

// ==================== 页面初始化 ====================

/**
 * 页面加载完成后自动执行
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('=== 学风领航初始化 ===');
    
    // 生成唯一的会话ID
    currentSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // 初始化易班SDK
    initYibanSDK();
});

// ==================== 易班SDK初始化 ====================

/**
 * 初始化易班SDK，识别用户身份
 */
function initYibanSDK() {
    console.log('正在初始化易班SDK...');
    
    // 检查是否在易班APP中打开
    var ua = navigator.userAgent.toLowerCase();
    isYibanEnvironment = ua.indexOf('yiban') > -1;
    
    console.log('是否在易班APP中:', isYibanEnvironment);
    
    if (isYibanEnvironment) {
        // 在易班APP中，尝试获取用户信息
        if (typeof YB !== 'undefined') {
            YB.init({
                appid: CONFIG.YIBAN_APP_ID,
                success: function(data) {
                    console.log('易班SDK初始化成功', data);
                    getYibanUserInfo();
                },
                fail: function(error) {
                    console.error('易班SDK初始化失败', error);
                    showTip('初始化失败，请刷新页面重试');
                    setTestUserInfo();
                }
            });
        } else {
            console.warn('易班SDK未加载');
            setTestUserInfo();
        }
    } else {
        // 不在易班APP中，使用测试模式
        console.log('不在易班APP中，使用测试模式');
        setTestUserInfo();
    }
}

/**
 * 获取易班用户信息
 */
function getYibanUserInfo() {
    YB.getUserInfo({
        success: function(data) {
            console.log('获取用户信息成功', data);
            
            // 保存用户ID
            currentUserId = data.userid || data.id;
            
            // 显示用户信息
            document.getElementById('userName').textContent = data.username || data.name || '易班用户';
            document.getElementById('userId').textContent = 'ID: ' + currentUserId;
            
            // 如果有头像，显示头像
            if (data.userimg || data.avatar) {
                document.getElementById('userAvatar').innerHTML = 
                    '<img src="' + (data.userimg || data.avatar) + '" style="width:100%;height:100%;border-radius:50%;">';
            }
            
            // 自动注册学生信息
            registerStudent(data);
        },
        fail: function(error) {
            console.error('获取用户信息失败', error);
            showTip('获取用户信息失败');
            setTestUserInfo();
        }
    });
}

/**
 * 测试模式：设置模拟用户信息
 */
function setTestUserInfo() {
    currentUserId = 'test_user_' + Date.now();
    
    document.getElementById('userName').textContent = '测试用户';
    document.getElementById('userId').textContent = '测试模式（非易班环境）';
    
    console.log('测试模式，用户ID:', currentUserId);
}

// ==================== 功能页面切换 ====================

/**
 * 打开功能页面
 * @param {string} feature - 功能名称（chat/plan/checkin/resources/stats/knowledge）
 */
function openFeature(feature) {
    console.log('打开功能:', feature);
    
    // 隐藏主页面元素
    document.querySelector('.header').style.display = 'none';
    document.querySelector('.user-info').style.display = 'none';
    document.querySelector('.menu-container').style.display = 'none';
    
    // 根据功能类型显示对应页面
    switch(feature) {
        case 'chat':
            // 直接打开对话界面
            document.getElementById('chatContainer').style.display = 'flex';
            break;
            
        case 'checkin':
            // 打开打卡界面
            document.getElementById('checkinContainer').style.display = 'block';
            break;
            
        case 'plan':
        case 'resources':
        case 'stats':
        case 'knowledge':
            // 这些功能复用对话界面
            document.getElementById('chatContainer').style.display = 'flex';
            
            // 发送预设消息
            var messages = {
                plan: '我想查看我的学习计划',
                resources: '请告诉我学校的学习资源和竞赛信息',
                stats: '查询我的成长统计数据',
                knowledge: '介绍一下知识库有哪些内容'
            };
            
            setTimeout(function() {
                sendPresetMessage(messages[feature]);
            }, 500);
            break;
    }
}

/**
 * 关闭功能页面，返回主页
 */
function closeFeature() {
    console.log('返回主页');
    
    // 显示主页面元素
    document.querySelector('.header').style.display = 'block';
    document.querySelector('.user-info').style.display = 'flex';
    document.querySelector('.menu-container').style.display = 'grid';
    
    // 隐藏所有功能页面
    document.getElementById('chatContainer').style.display = 'none';
    document.getElementById('checkinContainer').style.display = 'none';
}

// ==================== 对话功能 ====================

/**
 * 发送用户消息
 */
function sendMessage() {
    var inputElement = document.getElementById('userInput');
    var message = inputElement.value.trim();
    
    if (!message) {
        showTip('请输入内容');
        return;
    }
    
    // 清空输入框
    inputElement.value = '';
    
    // 在界面上显示用户消息
    addMessage(message, 'user');
    
    // 显示加载动画
    showLoading();
    
    // 调用智能体API
    callAgentAPI(message);
}

/**
 * 发送预设消息（用于功能按钮）
 */
function sendPresetMessage(message) {
    addMessage(message, 'user');
    showLoading();
    callAgentAPI(message);
}

/**
 * 处理回车键发送
 */
function handleKeyPress(event) {
    if (event.key === 'Enter' || event.keyCode === 13) {
        sendMessage();
    }
}

/**
 * 在对话界面添加消息
 * @param {string} content - 消息内容
 * @param {string} type - 消息类型（'user' 或 'bot'）
 */
function addMessage(content, type) {
    var messagesContainer = document.getElementById('chatMessages');
    
    // 创建消息元素
    var messageDiv = document.createElement('div');
    messageDiv.className = 'message ' + type + '-message';
    
    var contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(contentDiv);
    messagesContainer.appendChild(messageDiv);
    
    // 滚动到底部
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * 调用智能体API获取回复
 * @param {string} message - 用户消息
 */
function callAgentAPI(message) {
    console.log('调用API, 消息:', message);
    
    // 构造请求数据
    var requestData = {
        type: 'query',
        session_id: currentSessionId,
        content: {
            query: {
                prompt: [{
                    type: 'text',
                    content: {
                        text: message,
                        user_id: currentUserId
                    }
                }]
            }
        }
    };
    
    // 发送请求
    fetch(CONFIG.API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
    })
    .then(function(response) {
        console.log('API响应状态:', response.status);
        
        if (!response.ok) {
            throw new Error('网络请求失败: ' + response.status);
        }
        
        return response.text();
    })
    .then(function(text) {
        console.log('API响应内容:', text);
        
        hideLoading();
        
        // 尝试解析响应
        try {
            // 处理SSE格式的响应
            var lines = text.split('\n');
            var result = '';
            
            for (var i = 0; i < lines.length; i++) {
                var line = lines[i].trim();
                if (line.startsWith('data:')) {
                    try {
                        var data = JSON.parse(line.substring(5).trim());
                        if (data.content) {
                            result += data.content;
                        }
                    } catch (e) {
                        // 忽略解析错误
                    }
                }
            }
            
            if (result) {
                addMessage(result, 'bot');
            } else {
                // 如果解析失败，直接显示原始响应
                addMessage(text || '收到回复，但内容为空', 'bot');
            }
        } catch (e) {
            console.error('解析响应失败:', e);
            addMessage('收到回复，但格式有误', 'bot');
        }
    })
    .catch(function(error) {
        console.error('API调用失败:', error);
        hideLoading();
        
        // 显示错误提示
        addMessage('抱歉，网络连接失败，请检查：\n1. API地址是否正确\n2. 网络是否正常\n3. 服务器是否已部署', 'bot');
    });
}

// ==================== 打卡功能 ====================

/**
 * 选择心情分数
 * @param {number} score - 心情分数（1-5）
 */
function selectMood(score) {
    selectedMood = score;
    
    // 更新选中状态
    var moodItems = document.querySelectorAll('.mood-item');
    moodItems.forEach(function(item, index) {
        if (index === score - 1) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

/**
 * 提交打卡
 */
function submitCheckin() {
    var studyDuration = document.getElementById('studyDuration').value;
    var completedTasks = document.getElementById('completedTasks').value;
    var tomorrowGoal = document.getElementById('tomorrowGoal').value;
    
    // 验证必填项
    if (!studyDuration || studyDuration <= 0) {
        showTip('请输入学习时长');
        return;
    }
    
    if (!completedTasks || completedTasks < 0) {
        completedTasks = 0;
    }
    
    // 显示加载
    showLoading();
    
    // 构造打卡消息
    var checkinMessage = '我要打卡，今天学习了' + studyDuration + '分钟';
    checkinMessage += '，完成了' + completedTasks + '个任务';
    checkinMessage += '，心情' + selectedMood + '分';
    
    if (tomorrowGoal) {
        checkinMessage += '，明日目标：' + tomorrowGoal;
    }
    
    // 关闭打卡界面
    document.getElementById('checkinContainer').style.display = 'none';
    
    // 打开对话界面
    document.getElementById('chatContainer').style.display = 'flex';
    
    // 发送打卡消息
    setTimeout(function() {
        sendPresetMessage(checkinMessage);
    }, 300);
}

// ==================== 学生注册 ====================

/**
 * 自动注册学生信息（后台静默执行）
 * @param {Object} userInfo - 易班用户信息
 */
function registerStudent(userInfo) {
    console.log('自动注册学生信息...');
    
    var registerMessage = '请帮我注册学生信息';
    
    if (userInfo.username || userInfo.name) {
        registerMessage += '，姓名：' + (userInfo.username || userInfo.name);
    }
    
    registerMessage += '，用户ID：' + currentUserId;
    
    // 静默发送注册请求（不显示在界面上）
    var requestData = {
        type: 'query',
        session_id: currentSessionId,
        content: {
            query: {
                prompt: [{
                    type: 'text',
                    content: {
                        text: registerMessage,
                        user_id: currentUserId
                    }
                }]
            }
        }
    };
    
    fetch(CONFIG.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
    })
    .then(function(response) {
        console.log('学生注册请求已发送');
    })
    .catch(function(error) {
        console.error('学生注册请求失败:', error);
    });
}

// ==================== 工具函数 ====================

/**
 * 显示加载动画
 */
function showLoading() {
    document.getElementById('loading').style.display = 'flex';
}

/**
 * 隐藏加载动画
 */
function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

/**
 * 显示提示消息
 * @param {string} message - 提示内容
 */
function showTip(message) {
    // 创建提示元素
    var tip = document.createElement('div');
    tip.className = 'tip-message';
    tip.textContent = message;
    document.body.appendChild(tip);
    
    // 2秒后移除
    setTimeout(function() {
        if (tip.parentNode) {
            document.body.removeChild(tip);
        }
    }, 2000);
}

// ==================== 日志输出 ====================

console.log('=== 学风领航前端脚本加载完成 ===');
console.log('配置信息:');
console.log('- API_URL:', CONFIG.API_URL);
console.log('- YIBAN_APP_ID:', CONFIG.YIBAN_APP_ID);
console.log('提示: 如果看到这个日志，说明脚本已正确加载');