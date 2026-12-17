
<template>
	<view class="ux-bg-grey6" style="min-height:100vh;">
		<view class="ux-bg-primary status-bar">&nbsp;</view>
		<view class="ux-padding-large">
			<view class="ux-mt-large">
				<text class="ux-h1">马上开始...</text><br><br>
				<text class="ux-h6">正在下载离线数据库。</text><br><br>
				<text>{{err}}</text>
				<progress :percent="downloadProgress" show-info stroke-width="3" activeColor="#114598" />
			</view>
		</view>
	</view>
</template>
<script>
	import { uniGet, fetchServiceEndpoints, applyFirstServiceSources } from "@/scripts/req.js";
	// #ifdef APP-HARMONY
	import { unzip } from '@/uni_modules/harmony-unzip';
	import { getCacheDirectory } from '@/uni_modules/harmony-sqlite';
	import { installHarmonyDatabase } from '@/scripts/sqlite.js';

	function harmonyFile(method, options) {
		const fs = uni.getFileSystemManager();
		return new Promise((success, fail) => fs[method]({ ...options, success, fail }));
	}

	async function installHarmonyZip(tempFilePath) {
		const cacheRoot = uni.env?.CACHE_PATH || getCacheDirectory();
		const cache = `${cacheRoot.replace(/\/$/, '')}/railgo-db-${Date.now()}-${Math.random().toString(36).slice(2)}`;
		const zipPath = `${cache}/railgo.zip`;
		await harmonyFile('mkdir', { dirPath: cache, recursive: true });
		try {
			await harmonyFile('copyFile', { srcPath: tempFilePath, destPath: zipPath });
			await installHarmonyDatabase(async destPath => {
				const exists = await harmonyFile('access', { path: destPath }).then(() => true, () => false);
				if (exists) await harmonyFile('rmdir', { dirPath: destPath, recursive: true });
				await new Promise((success, fail) => unzip({ zipPath, destPath, success, fail }));
			});
		} finally {
			await harmonyFile('rmdir', { dirPath: cache, recursive: true }).catch(error => {
				console.warn('清理下载缓存失败', error);
			});
		}
	}
	// #endif

	// #ifdef APP-PLUS
	import { loadDB } from '@/scripts/sqlite.js';
	const saveFileAsync = (tempFilePath) => {
		return new Promise((resolve, reject) => {
			uni.saveFile({
				tempFilePath: tempFilePath,
				success: res => resolve(res),
				fail: err => reject(err)
			});
		});
	};

	const decompressAsync = (filePath, targetDir) => {
		return new Promise((resolve, reject) => {
			plus.zip.decompress(filePath, targetDir, resolve, reject);
		});
	};
	// #endif

	export default {
		data() {
			return {
				downloadProgress: 0,
				err: ""
			}
		},
		async onReady() {
		    // #ifdef APP-PLUS || APP-HARMONY
		    try {
		        const dbUrlBase = uni.getStorageSync('service_source_update_db') || 'https://gateway.zenglingkun.cn';
		        const dbUrlResponse = await uniGet(dbUrlBase + "/api/v2/url/db");
		        const downloadUrl = dbUrlResponse.data.url;
		
		        const downloadResult = await new Promise((resolve, reject) => {
		            const downloadTask = uni.downloadFile({
		                url: downloadUrl,
		                success: res => {
		                    if (res.statusCode === 200) {
		                        resolve(res);
		                    } else {
		                        reject(new Error(`下载失败，状态码: ${res.statusCode}`));
		                    }
		                },
		                fail: err => reject(err)
		            });
		            downloadTask.onProgressUpdate((res) => {
		                this.downloadProgress = res.progress;
		            });
		        });
		
		        // 确保临时文件存在
		        if (!downloadResult.tempFilePath) {
		            throw new Error("未获取到临时文件路径");
		        }
		
		        this.err = '正在获取数据库信息...';
		        const finalInfoResponse = await uniGet(dbUrlBase + '/api/v2/info');
		        if (finalInfoResponse.status !== 200 || !finalInfoResponse.data?.latest_db) {
		            throw new Error('获取数据库信息失败: ' + JSON.stringify(finalInfoResponse.data));
		        }

		        // #ifdef APP-PLUS
		        this.err = '正在保存文件...';
		        const savedFile = await saveFileAsync(downloadResult.tempFilePath);
		        this.err = '正在解压文件...';
		        await decompressAsync(savedFile.savedFilePath, '_doc/');
		        this.err = '正在加载数据库...';
		        await loadDB();
		        // #endif
		        // #ifdef APP-HARMONY
		        this.err = '正在解压和加载数据库...';
		        await installHarmonyZip(downloadResult.tempFilePath);
		        // #endif

		        uni.setStorageSync('offlineDataVersion', finalInfoResponse.data.latest_db);
		        uni.setStorageSync('offlineDataVersionText', finalInfoResponse.data.db);

		
		        // 设置完成标志；数据源步骤已移除：云端获取并全部选第一个后进入主页
		        uni.setStorageSync("oobe", true);
		        uni.setStorageSync("mode", "local");
		        await this.initSourcesAndGo();
		
		    } catch (e) {
		        console.error("下载或初始化过程中发生错误:", e);
		        const message = e.message || e.errMsg || JSON.stringify(e);
		        this.err = "发生错误: " + message;
		        uni.showModal({
		            title: "错误",
		            content: "下载或加载数据库失败: " + message,
		            showCancel: false
		        });
		    }
		    // #endif
		
		    // #ifdef H5
		    uni.setStorageSync("oobe", true);
		    uni.setStorageSync("mode", "network");
		    await this.initSourcesAndGo();
		    // #endif
		},
		methods: {
			// 数据源步骤已移除：云端获取服务端点并全部选第一个，然后进入主页
			initSourcesAndGo: async function() {
				const rawList = await fetchServiceEndpoints();
				if (rawList) applyFirstServiceSources(rawList);
				uni.reLaunch({
					url: '/pages/index/index'
				});
			}
		}
	}
</script>

<style>
	.primary-button {
		width: 100rpx;
		height: 100rpx;
		border-radius: 50%;
		text-align: center;
		line-height: 100rpx;
		background-color: #114598;
		color: #fff;
		margin-top: 80rpx;
	}

	.icon {
		font-size: 40rpx;
	}
</style>
