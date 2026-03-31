/**
 * 易班SDK简化封装
 * 
 * 说明：
 * - 这个文件是对易班官方SDK的简单封装
 * - 官方SDK已经在 index.html 中通过CDN引入
 * - 这个文件提供更简单易用的接口
 */

// 易班SDK全局对象
var YB_SDK = {
    
    /**
     * 初始化SDK
     * @param {Object} options - 配置选项
     * @param {string} options.appid - 易班应用ID
     * @param {function} options.success - 成功回调
     * @param {function} options.fail - 失败回调
     */
    init: function(options) {
        console.log('YB_SDK.init() 被调用');
        console.log('- appid:', options.appid);
        
        if (typeof YB === 'undefined') {
            console.warn('警告: 未检测到易班环境（YB对象不存在）');
            console.warn('可能原因: 1. 不在易班APP中打开 2. 易班SDK未正确加载');
            
            if (options.fail) {
                options.fail({ 
                    code: -1, 
                    msg: '不在易班环境中或SDK未加载' 
                });
            }
            return;
        }
        
        try {
            YB.init({
                appid: options.appid,
                success: function(data) {
                    console.log('易班SDK初始化成功');
                    if (options.success) {
                        options.success(data);
                    }
                },
                fail: function(error) {
                    console.error('易班SDK初始化失败:', error);
                    if (options.fail) {
                        options.fail(error);
                    }
                }
            });
        } catch (e) {
            console.error('调用YB.init()时发生错误:', e);
            if (options.fail) {
                options.fail({ code: -2, msg: 'SDK调用异常' });
            }
        }
    },
    
    /**
     * 获取用户信息
     * @param {Object} options - 回调函数
     * @param {function} options.success - 成功回调，参数为用户信息对象
     * @param {function} options.fail - 失败回调
     */
    getUserInfo: function(options) {
        console.log('YB_SDK.getUserInfo() 被调用');
        
        if (typeof YB === 'undefined') {
            console.warn('易班环境不可用');
            if (options.fail) {
                options.fail({ code: -1, msg: '易班环境不可用' });
            }
            return;
        }
        
        try {
            YB.getUserInfo({
                success: function(data) {
                    console.log('获取用户信息成功:', data);
                    
                    var userInfo = {
                        userid: data.userid || data.id || data.userID,
                        username: data.username || data.name || data.userName,
                        userimg: data.userimg || data.avatar || data.headimgurl,
                        school: data.school || data.schoolName
                    };
                    
                    if (options.success) {
                        options.success(userInfo);
                    }
                },
                fail: function(error) {
                    console.error('获取用户信息失败:', error);
                    if (options.fail) {
                        options.fail(error);
                    }
                }
            });
        } catch (e) {
            console.error('调用YB.getUserInfo()时发生错误:', e);
            if (options.fail) {
                options.fail({ code: -2, msg: 'SDK调用异常' });
            }
        }
    },
    
    /**
     * 分享功能
     * @param {Object} options - 分享配置
     * @param {string} options.title - 分享标题
     * @param {string} options.content - 分享内容
     * @param {string} options.url - 分享链接
     * @param {string} options.image - 分享图片
     * @param {function} options.success - 成功回调
     * @param {function} options.fail - 失败回调
     */
    share: function(options) {
        console.log('YB_SDK.share() 被调用');
        
        if (typeof YB === 'undefined') {
            console.warn('易班环境不可用，无法使用分享功能');
            return;
        }
        
        try {
            YB.share({
                title: options.title || '学风领航',
                content: options.content || '广东海洋大学机械工程学院易班智能学习助手',
                url: options.url || window.location.href,
                image: options.image || '',
                success: options.success,
                fail: options.fail
            });
        } catch (e) {
            console.error('分享失败:', e);
        }
    },
    
    /**
     * 检查是否在易班APP中
     * @returns {boolean} 是否在易班APP中
     */
    isYibanApp: function() {
        var ua = navigator.userAgent.toLowerCase();
        return ua.indexOf('yiban') > -1;
    },
    
    /**
     * 获取易班版本号
     * @returns {string} 易班版本号
     */
    getVersion: function() {
        if (typeof YB !== 'undefined' && YB.version) {
            return YB.version;
        }
        return '未知版本';
    }
};

// 输出加载日志
console.log('=== 易班SDK封装文件加载完成 ===');
console.log('YB_SDK 对象已创建，包含以下方法:');
console.log('- YB_SDK.init(options) - 初始化SDK');
console.log('- YB_SDK.getUserInfo(options) - 获取用户信息');
console.log('- YB_SDK.share(options) - 分享功能');
console.log('- YB_SDK.isYibanApp() - 检查是否在易班APP中');
console.log('- YB_SDK.getVersion() - 获取易班版本号');