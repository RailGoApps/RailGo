<template>
	<view class="ux-bg-grey5 result-page" style="min-height:100vh; padding-bottom: 40rpx;">
		<back-header></back-header>

		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2" style="display: block; margin-top: 10rpx;">{{keyword}}</text>
			<view class="ux-mt-small">
				<text class="custom-badge">
					{{ isQueryTypeRun ? $t('emu.runHistory') : $t('emu.allocation') }}
				</text>
			</view>
		</view>
		
		<view class="ux-pl ux-pr ux-pb">
			<view class="ux-text-center ux-padding-small ux-mb ux-h6 info-bar" style="margin-bottom: 35rpx;">
				<text class="ux-bold">{{ $t('emu.operationDisclaimer') }}</text>
			</view>

			<!-- 骨架屏：首屏检索期间占位 -->
			<view v-if="skeleton" class="sk-list">
				<view v-for="i in 5" :key="i" class="sk-card">
					<skeleton w="38%" h="34rpx" mr="24rpx" />
					<skeleton w="84rpx" h="24rpx" />
					<view class="sk-row">
						<skeleton w="130rpx" h="26rpx" mr="20rpx" mt="6rpx" />
						<skeleton flex w="0" h="26rpx" mt="6rpx" />
					</view>
					<view class="sk-row">
						<skeleton w="130rpx" h="26rpx" mr="20rpx" mt="18rpx" />
						<skeleton w="150rpx" h="34rpx" radius="8rpx" mt="18rpx" />
						<skeleton w="150rpx" h="34rpx" radius="8rpx" mr="0" mt="18rpx" />
					</view>
				</view>
			</view>

			<block v-if="!skeleton">
			<block v-if="isQueryTypeRun">
				<uni-table border="false" stripe="false" :loading="loading" :empty-text="$t('emu.tableEmpty')" class="custom-table-container" >
					<uni-tr v-for="(item,index) in displayData" :key="index" class="magic-card no-click">
						<uni-td align="left" class="card-cell">
							<view class="card-main">
								<view class="card-header">
									<text class="card-title">{{item.runDate}}</text>
									<text v-if="item.coupling" class="coupling-tag">{{ $t('emu.coupled') }}</text>
								</view>
								<view class="card-body">
									<view class="info-row">
										<text class="label">{{ $t('emu.trainNumberLabel') }}</text>
										<text class="value text-highlight">{{item.trainNum}}</text>
									</view>
									<view class="info-row" style="align-items: center;">
										<text class="label">{{ $t('emu.trainsetLabel') }}</text>
										<view class="value emu-list">
											<block v-for="(code, cIdx) in item.trainCode" :key="cIdx">
												<view class="emu-code-click-block" hover-class="emu-code-active" @click="goToInfo(code)">
													<text class="emu-code-text">{{code}}</text>
													<uni-icons type="right" size="12" color="#114598" style="margin-left: 6rpx;"></uni-icons>
												</view>
												<text v-if="cIdx < item.trainCode.length - 1" class="plus-split">+</text>
											</block>
										</view>
									</view>
								</view>
							</view>
							<view class="arrow-box placeholder-arrow">
								<uni-icons type="right" size="18" color="#dddddd"></uni-icons>
							</view>
						</uni-td>
					</uni-tr>
				</uni-table>
			</block>

			<block v-else>
				<uni-section style="background-color:#eeeeee;margin-left:-1.2vh;margin-bottom: 20rpx;" type="line" :title="$t('emu.recordCount', { total: totalCount, loaded: displayData.length })"></uni-section>
				
				<uni-table border="false" stripe="false" :loading="loading" :empty-text="$t('emu.tableEmpty')" class="custom-table-container">
					<uni-tr v-for="(item,index) in displayData" :key="index" class="magic-card" hover-class="card-active" @click="goToInfo(item.id)">
						<uni-td align="left" class="card-cell">
							<view class="card-main">
								<view class="card-header">
									<text class="card-title emu-id">{{item.id}}</text>
									<text class="emu-model-tag">{{item.model}}</text>
								</view>
								<view class="card-body">
									<view class="info-row">
										<text class="label">{{ $t('emu.bureauLabel') }}</text>
										<text class="value">{{item.bureau}}</text>
									</view>
									<view class="info-row">
										<text class="label">{{ $t('emu.depotLabel') }}</text>
										<text class="value">{{item.depot}}</text>
									</view>
								</view>
							</view>
							<view class="arrow-box">
								<uni-icons type="right" size="18" color="#bbbbbb"></uni-icons>
							</view>
						</uni-td>
					</uni-tr>
				</uni-table>
				
				<view v-if="hasMore" class="ux-text-center ux-padding">
					<text class="ux-text-small ux-opacity-5">{{ $t('emu.scrollForMore') }}</text>
				</view>
			</block>
			</block>

			<view v-if="displayData.length === 0 && !loading && !skeleton" class="ux-text-center ux-padding" style="margin-top: 60rpx;">
				<text class="ux-opacity-6">{{ $t('emu.noResults') }}</text>
			</view>
			
			<br>
			<view class="ux-flex ux-row ux-justify-content-center" style="margin-top: 30rpx;">
				<text class="ux-text-small ux-opacity-4">{{ $t('emu.source') }}</text>
			</view>
		</view>
	</view>
</template>

<script>
import { uniGet } from "@/scripts/req.js";

export default {
	data() {
		return {
			keyword: "",
			isQueryTypeRun: true, 
			keywordType: "",     
			loading: false,
			skeleton: true,
			displayData: [], 
			allServerData: [],   
			totalCount: 0,
			pageSize: 15,        
			currentPage: 1,      
			hasMore: false
		}
	},
	onLoad(options) {
		this.keyword = (options.keyword || "").trim();
		this.analyzeQueryType();
		this.fillInData();
		
		const c = uni.getStorageSync("search");
		uni.setStorage({
			key: 'search',
			data: (c || 0) + 1
		});
	},
	onShow() {
		// #ifdef APP-PLUS
		plus.navigator.setStatusBarBackground('#114598');
		// #endif
	},
	onReachBottom() {
		if (!this.isQueryTypeRun && this.hasMore && !this.loading) {
			this.loadNextLocalPage();
		}
	},
	methods: {
		back() {
			uni.navigateBack();
		},
		analyzeQueryType() {
			const kw = this.keyword;
			const trainNumReg = /^[A-Z]\d{1,4}$/i;
			const emuIdReg = /^[A-Z0-9]+(?:-[A-Z0-9]+)*-\d+/i;
			
			if (trainNumReg.test(kw) || emuIdReg.test(kw)) {
				this.isQueryTypeRun = true;
			} else {
				this.isQueryTypeRun = false;
				const pureNumberReg = /^\d+$/;
				if (pureNumberReg.test(kw)) {
					this.keywordType = "Number";
				} else {
					this.keywordType = "Model";
				}
			}
		},
		async fillInData() {
			this.loading = true;
			this.displayData = [];
			
			try {
				const runBase = uni.getStorageSync('service_source_emu_run') || 'https://emu.railgo.zenglingkun.cn';
				const assignmentBase = uni.getStorageSync('service_source_emu_assignment') || 'https://emu.railgo.zenglingkun.cn';
				let apiUrl = "";
				
				if (this.isQueryTypeRun) {
					apiUrl = runBase + `/api/query?keyword=${encodeURIComponent(this.keyword)}`;
					const response = await uniGet(apiUrl);
					
					if (response && response.data && response.data.success && response.data.data) {
						this.displayData = response.data.data;
					}
				} else {
					apiUrl = assignmentBase + `/api/car/query?keyword=${encodeURIComponent(this.keyword)}&keywordType=${this.keywordType}`;
					const response = await uniGet(apiUrl);
					
					if (response && response.data && response.data.success && response.data.data) {
						this.allServerData = response.data.data;
						this.totalCount = response.data.count || this.allServerData.length;
						this.currentPage = 1;
						this.renderLocalPage();
					}
				}
				
				if (this.displayData.length === 0) {
					uni.redirectTo({ url: '/pages/404/404' });
				}
				
			} catch (error) {
				console.error("接口聚合调取失败", error);
				uni.showToast({ title: this.$t('emu.loadFailed'), icon: "none" });
				if (this.displayData.length === 0) {
					uni.redirectTo({ url: '/pages/404/404' });
				}
			} finally {
				this.loading = false;
				this.skeleton = false;
			}
		},
		renderLocalPage() {
			const start = 0;
			const end = this.currentPage * this.pageSize;
			this.displayData = this.allServerData.slice(start, end);
			this.hasMore = end < this.allServerData.length;
		},
		loadNextLocalPage() {
			this.loading = true;
			setTimeout(() => {
				this.currentPage++;
				this.renderLocalPage();
				this.loading = false;
			}, 200);
		},
		// 路由中继器：携带车号参数跳转到刚刚编写的 info 页面
		goToInfo(emuId) {
			if (!emuId) return;
			uni.navigateTo({
				url: `/pages/emu/info?emu=${encodeURIComponent(emuId)}`
			});
		}
	}
}
</script>

<style scoped>
/* 顶栏提示区 */
.info-bar {
	background-color: #e9eef5;
	border: 1px solid #114598;
	border-radius: 10rpx;
	color: #114598;
	padding: 16rpx;
	margin-bottom: 24rpx;
	font-size: 26rpx;
}

.custom-badge {
	display: inline-block;
	background-color: #114598; 
	color: #ffffff; 
	padding: 6rpx 20rpx; 
	border-radius: 8rpx; 
	font-size: 24rpx;
}

/* ================= 核心：uni-table 全新魔改卡片系统 ================= */
::v-deep .custom-table-container {
	background-color: transparent !important;
	border: none !important;
}
::v-deep .uni-table {
	background-color: transparent !important;
	border: none !important;
}

/* 统一卡片底色面板形态 */
::v-deep .magic-card {
	display: block !important;
	background-color: #ffffff !important;
	border-radius: 16rpx !important;
	margin-bottom: 24rpx !important;
	border-left: 10rpx solid #114598 !important; /* 经典深蓝色带 */
	box-shadow: 0 4rpx 16rpx rgba(17, 69, 152, 0.06) !important; 
	overflow: hidden !important;
	transition: all 0.1s ease-in-out !important;
}

/* 当整张卡片支持点击时的反馈（用于配属信息） */
.card-active {
	background-color: #f4f7fb !important;
	transform: scale(0.99) !important;
}

/* 当整张卡片不支持点击时的降级（用于运行记录） */
::v-deep .magic-card.no-click {
	background-color: #ffffff !important;
	transform: none !important;
}

::v-deep .card-cell {
	display: flex !important;
	flex-direction: row !important;
	align-items: center !important;
	padding: 24rpx 16rpx 24rpx 24rpx !important;
	border: none !important; 
	width: 100% !important;
	box-sizing: border-box !important;
}

.card-main {
	flex: 1 !important;
	display: flex !important;
	flex-direction: column !important;
	overflow: hidden !important;
}

/* 右侧大箭头框 */
.arrow-box {
	width: 50rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}
/* 运行记录里不需要这个大箭头，将其设为浅色占位，保持视觉对称平衡 */
.placeholder-arrow {
	opacity: 0.25;
}

/* 卡片公共内部排版 */
.card-header {
	display: flex !important;
	flex-direction: row !important;
	align-items: center !important;
	gap: 16rpx;
	border-bottom: 1rpx solid #f8f8f8 !important;
	padding-bottom: 12rpx !important;
	margin-bottom: 14rpx !important;
}
.card-title {
	font-size: 32rpx !important;
	font-weight: 700 !important;
	color: #333333 !important;
}
.emu-id {
	color: #114598 !important; 
}
.coupling-tag {
	background-color: #e1f5fe !important;
	color: #0288d1 !important;
	font-size: 22rpx !important;
	padding: 2rpx 12rpx !important;
	border-radius: 4rpx !important;
	font-weight: bold !important;
}
.emu-model-tag {
	background-color: #f5f5f5 !important;
	color: #555555 !important;
	font-size: 24rpx !important;
	padding: 2rpx 12rpx !important;
	border-radius: 6rpx !important;
}

.card-body {
	display: flex !important;
	flex-direction: column !important;
	gap: 12rpx !important;
}
.info-row {
	display: flex !important;
	flex-direction: row !important;
	align-items: flex-start !important;
	font-size: 28rpx !important;
	line-height: 1.4 !important;
}
.info-row .label {
	width: 145rpx !important;
	color: #888888 !important;
	flex-shrink: 0 !important;
}
.info-row .value {
	color: #333333 !important;
	font-weight: 600 !important;
	flex: 1 !important;
}
.text-highlight {
	color: #114598 !important;
	font-size: 29rpx !important;
}

/* 车组号列表弹性包裹区 */
.emu-list {
	display: flex !important;
	flex-direction: row !important;
	align-items: center !important;
	flex-wrap: wrap !important;
	gap: 12rpx !important;
}

/* ================= 核心高亮：每一个独立车号的胶囊按钮 ================= */
.emu-code-click-block {
	display: inline-flex !important;
	flex-direction: row !important;
	align-items: center !important;
	background-color: #f0f4fa !important; /* 浅品牌背景色 */
	padding: 6rpx 14rpx !important;
	border-radius: 8rpx !important;
	border: 1rpx solid #d0e0f5 !important;
	transition: all 0.1s ease-in-out;
}

/* 按钮点击下的气泡回弹反馈 */
.emu-code-active {
	background-color: #114598 !important; /* 点击时反转为深蓝色 */
	border-color: #114598 !important;
}
/* 点击反转时，文字和内置箭头的颜色补正 */
.emu-code-active .emu-code-text {
	color: #ffffff !important;
}
::v-deep .emu-code-active .uni-icons {
	color: #ffffff !important;
}

.emu-code-text {
	color: #114598 !important;
	font-size: 26rpx !important;
	font-weight: bold !important;
}
.plus-split {
	color: #bbbbbb !important;
	font-weight: bold !important;
	margin: 0 4rpx;
}

/* ================= 骨架屏 ================= */
.sk-list {
	display: flex;
	flex-direction: column;
}
.sk-card {
	background-color: #ffffff;
	border-radius: 16rpx;
	margin-bottom: 24rpx;
	border-left: 10rpx solid #e3e9f1;
	padding: 24rpx;
	box-sizing: border-box;
}
.sk-row {
	display: flex;
	flex-direction: row;
	align-items: center;
}
@media (min-width: 768px) {
	:deep(.custom-table-container .uni-table) {
		display: grid !important;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 16px;
	}
	:deep(.magic-card) { min-width: 0; }
	.sk-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
}
</style>