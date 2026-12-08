<template>
	<view class="ux-bg-grey5 result-page" style="min-height:100vh;">
	<back-header></back-header>
		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">{{keyword}}</text>
		</view>
		<view class="ux-pl ux-pr ux-pb">
			<view v-if="!isValidKeyword" class="ux-text-center ux-padding-small ux-mb ux-h6 ux-text-center ux-text-red">
				<text class="ux-bold">{{ $t('assignment.invalidKeyword') }}</text>
			</view>

			<!-- 骨架屏：查询期间占位 -->
			<view v-if="skeleton" class="sk-table">
				<view v-for="i in 6" :key="i" class="sk-tr">
					<skeleton w="90rpx" h="26rpx" />
					<skeleton w="110rpx" h="26rpx" />
					<skeleton w="130rpx" h="26rpx" />
					<skeleton w="150rpx" h="26rpx" />
					<skeleton w="110rpx" h="26rpx" />
					<skeleton flex w="0" h="26rpx" mr="0" />
				</view>
			</view>

			<uni-table border stripe :loading="loading" :empty-text="$t('assignment.tableEmpty')" v-if="isValidKeyword && !skeleton">
				<uni-tr>
						<uni-th align="center" width="100px">{{ $t('assignment.model') }}</uni-th>
						<uni-th align="center" width="80px">{{ $t('assignment.serialNumber') }}</uni-th>
						<uni-th align="center">{{ $t('assignment.bureau') }}</uni-th>
						<uni-th align="center">{{ $t('assignment.depot') }}</uni-th>
						<uni-th align="center">{{ $t('assignment.manufacturer') }}</uni-th>
						<uni-th align="left">{{ $t('assignment.notes') }}</uni-th>
				</uni-tr>
					<uni-tr v-for="(item,index) in data" :key="index">
						<uni-td>{{item.trainModel}}</uni-td>
						<uni-td>{{item.trainSerialNumber}}</uni-td>
						<uni-td>{{item.bureau}}</uni-td>
						<uni-td>{{item.department}}</uni-td>
						<uni-td>{{item.manufacturer}}</uni-td>
						<uni-td>{{item.remark}}</uni-td>
					</uni-tr>
			</uni-table>
			
			<view v-if="data.length === 0 && !loading && !skeleton && isValidKeyword" class="ux-text-center ux-padding">
				<text class="ux-opacity-6">{{ $t('assignment.noResults') }}</text>
			</view>

			<view v-if="data.length > 0" class="ux-flex ux-row ux-justify-content-center ux-mt">
				<button :disabled="cursor === 0" @click="prevPage" 
					class="ux-button ux-button-small ux-mr">{{ $t('assignment.previousPage') }}</button>
				<button :disabled="!hasMore" @click="nextPage" 
					class="ux-button ux-button-small ux-ml">{{ $t('assignment.nextPage') }}</button>
			</view>
			<view v-if="data.length > 0" class="ux-text-center ux-text-small ux-opacity-6 ux-mt-small">
				{{ $t('assignment.pagination', { page: currentPage, pages: totalPages, total: totalCount }) }}
			</view>

			<br>
			<view class="ux-flex ux-row ux-justify-content-center">
				<text class="ux-text-small ux-opacity-4">{{ $t('assignment.source') }}</text>
			</view>
		</view>
		<railgo-loader></railgo-loader>
	</view>
</template>

<script>
import {uniPost} from "@/scripts/req.js";
	import {showLoader, hideLoader} from "@/scripts/loader.js";
	import RailgoLoader from "@/components/railgo-loader/railgo-loader.vue";
	export default {
		components: {
			RailgoLoader
		},
		data() {
			return {
				"keyword": "",
				"future": true,
				"data": [],
				"cursor": 0, 
				"count": 15, 
				"hasMore": false, 
				"totalCount": 0, 
				"loading": false, 
				"skeleton": false, 
				"isValidKeyword": true 
			}
		},
		computed: {
			// 判断 keyword 是否为纯数字 (用于 trainSerialNumber)
			isPureNumber() {
				return /^\d+$/.test(this.keyword); 
			},
			// 判断 keyword 是否包含字母和数字 (用于 trainModel)
			isAlphanumeric() {
				// 匹配包含至少一个字母和至少一个数字的字符串
				return /[a-zA-Z]/.test(this.keyword) && /\d/.test(this.keyword);
			},
			// 计算当前页码
			currentPage() {
				return Math.floor(this.cursor / this.count) + 1;
			},
			// 计算总页数
			totalPages() {
				if (this.totalCount === 0) return 0;
				// Math.ceil(总数 / 每页数量)
				return Math.ceil(this.totalCount / this.count);
			}
		},
		onLoad(options) {
			this.keyword = options.keyword ? options.keyword.toUpperCase() : ''; // 统一转大写处理，以便匹配型号
			this.future = options.future;
			this.cursor = 0; 

			// 检查关键字是否有效，如果有效才进行数据填充
			if (this.isPureNumber || this.isAlphanumeric) {
				this.isValidKeyword = true;
				this.skeleton = true;
				this.fillInData();
			} else {
				this.isValidKeyword = false;
			}
			
			// 保持原有的存储逻辑
			const c = uni.getStorageSync("search");
			uni.setStorage({
				key: 'search',
				data: (c || 0) + 1
			});
		},
		onShow() {
			// 保持原有的设置状态栏颜色
			plus.navigator.setStatusBarBackground('#eeeeee');
		},
		methods: {
			back: function() {
				uni.navigateBack()
			},
			// 切换到上一页
			prevPage() {
				if (this.cursor > 0) {
					this.cursor -= this.count;
					this.fillInData(true);
				}
			},
			// 切换到下一页
			nextPage() {
				if (this.hasMore) {
					this.cursor += this.count;
					this.fillInData(true);
				}
			},
			
			fillInData: async function(isPaging = false) {
				if (!this.isValidKeyword) return; 

				if (isPaging) {
					showLoader(this.$t('assignment.loading')); // 首屏由骨架屏提示，翻页沿用加载动画
				}
				this.loading = true;
				if (!isPaging) {
					this.data = []; // 首次查询和非翻页时清空数据
				}
				
				// 确定查询类型
				let queryType = '';
				if (this.isPureNumber) {
					queryType = 'trainSerialNumber';
				} else if (this.isAlphanumeric) {
					queryType = 'trainModel';
				} else {
					this.isValidKeyword = false;
					this.loading = false;
					this.skeleton = false;
					return;
				}
				
			    let failureCode;
			    try {
			        const apiUrl = 'https://delay.data.railgo.zenglingkun.cn/api/trainAssignment/queryEmu';
			        
			        const postData = {
			            type: queryType, 
			            keyword: this.keyword,
			            trainCategory: 1, 
			            cursor: this.cursor,
			            count: this.count
			        };
			        
			        const response = await uniPost(apiUrl, postData);
			        
			        if (response.data.code === 200 && response.data.data) {
			            const result = response.data.data;
			            this.data = result.data || [];
			            this.hasMore = result.hasMore || false;
			            this.totalCount = result.totalCount || 0;

						// **新逻辑：首次查询无数据则跳转 404**
						if (!isPaging && this.cursor === 0 && this.data.length === 0) {
							uni.redirectTo({
								url: '/pages/404/404'
							});
						}

			        } else {
			            failureCode = response.data.code;
			            throw new Error(response.data.message || `查询失败，状态码: ${failureCode}`);
			        }
			        
			    } catch (error) {
			        console.error("数据加载失败", error);
			        uni.showToast({
			            title: failureCode == null
			                ? this.$t('assignment.loadFailed')
			                : this.$t('assignment.requestFailed', { code: failureCode }),
			            icon: "none",
			            duration: 2000
			        });
			        this.data = []; // 清空数据
			    } finally {
			        if (isPaging) {
			            hideLoader(); // 翻页沿用加载动画，首屏由骨架屏提示
			        }
			        this.loading = false;
			        this.skeleton = false;
			    }
			},
			
			// 原有的导航方法已无用
			getTrainNavigatorURL: function(item){ return ''; },
			getCarNavigatorURL: function(item, index){ return ''; }
		}
	}
</script>

<style>
/* 确保 ux-button 样式存在 */
.ux-button {
    background-color: #114598;
    color: white;
    padding: 5rpx 20rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
    line-height: 1.5;
}
.ux-button-small {
    font-size: 26rpx;
    padding: 3rpx 15rpx;
}
.ux-button[disabled] {
    background-color: #cccccc;
    color: #666666;
}
.ux-text-red {
	color: #e54d42;
}

/* 骨架屏 */
.sk-table {
	background-color: #ffffff;
	border-radius: 10rpx;
	padding: 10rpx 16rpx;
}
.sk-tr {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 20rpx;
	padding: 26rpx 0;
	border-bottom: 1rpx solid #f2f2f2;
}
.sk-tr:last-child {
	border-bottom: none;
}
</style>