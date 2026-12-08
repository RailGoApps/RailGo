<template>
	<view class="ux-bg-grey5" style="min-height:100vh;">
		<back-header></back-header>

		<view class="ux-pl ux-pr ux-pb"><br>
			
			<view v-if="coachData && !loading" class="ux-mt-normal">
				
				<view class="ux-bg-white ux-border-radius ux-padding ux-mb-small">
					<view class="ux-flex ux-align-items-center ux-space-between">
						<view>
							<text class="ux-h4 ux-bold">{{ coachData.trainStyle || $t('train.unknownModel') }}</text><br/>
							<text class="ux-text-small ux-color-grey">{{ $t('train.todaysAllocation', { number: coachData.carCode || $t('train.noFleetNumber') }) }}</text>
						</view>
						<view class="ux-text-right">
							<text class="ux-badge ux-text-small ux-color-white" style="background-color:#114598; padding:5rpx 15rpx;">
								{{ coachData.carType || $t('train.emu') }}
							</text>
						</view>
					</view>
				</view>

				<view class="ux-mt-normal">
					<view v-for="(item, index) in coachData.coachPicList" :key="index" class="ux-mb-normal">
						<view class="ux-bg-white ux-border-radius" style="overflow: hidden; line-height: 0; margin-top: 15rpx; ">
							<image 
								:src="getImageUrl(item.pictureUrl)" 
								mode="widthFix" 
								style="width: 100%; height: auto;"
								@click="preview(index)"
							></image>
						</view>
						<view class="ux-text-center ux-pt-small">
							<text class="ux-text-small ux-opacity-5">{{item.pictureName}}</text>
						</view>
					</view>
				</view>
			</view>

			<view v-if="!loading && (!coachData || !coachData.coachPicList || coachData.coachPicList.length === 0)" class="ux-flex ux-justify-content-center ux-pt-large">
				<text class="ux-text-small ux-opacity-3">{{ $t('train.noModelPictures') }}</text>
			</view>

		</view>
		<railgo-loader></railgo-loader>
	</view>
</template>

<script>
	// 引入你提供的 UniGet (req.js)
	import { uniGet } from "@/scripts/req";
	import { showLoader, hideLoader } from "@/scripts/loader.js";
	import RailgoLoader from "@/components/railgo-loader/railgo-loader.vue";

	export default {
		components: {
			RailgoLoader
		},
		watch: {
			loading(val) {
				if (val) {
					showLoader(this.$t('train.fetchingModel', { train: this.trainCode }));
				} else {
					hideLoader();
				}
			}
		},
		data() {
			return {
				trainCode: '',
				coachData: null,
				loading: false,
				// 默认使用当前日期
				runningDay: new Date().toISOString().slice(0, 10).replace(/-/g, "")
			}
		},
		onLoad(options) {
			// 直接从查询字符串获取 train 参数
			if (options.train) {
				this.trainCode = options.train.toUpperCase();
				this.getData();
			} else {
				uni.showToast({ title: this.$t('train.missingParameters'), icon: 'none' });
			}
		},
		methods: {
			back() {
				uni.navigateBack();
			},
			// 拼接12306图片完整地址
			getImageUrl(picName) {
				return picName;
			},
			async getData() {
				this.loading = true;
				this.coachData = null; // 请求前先清空旧数据，避免上一次的结果残留导致视觉闪烁
				try {
					const coachBase = uni.getStorageSync('service_source_coach') || 'https://rg-api.zenglingkun.cn';
					const apiUrl = coachBase + `/api/v2/getCoachPic?train=${this.trainCode}`;
					// 使用 UniGet 发起请求
					const res = await uniGet(apiUrl);
					
					// 核心修复：严格验证返回的 data 是否有内容
					if (res && res.data && res.data.data && Object.keys(res.data.data).length > 0) {
						this.coachData = res.data.data;
					} else {
						// 即使网络请求成功(200)，但 data 项目为空白或 null
						this.coachData = null;
						console.warn("未获取到有效的车型图片数据：data 为空");
					}
				} catch (e) {
					this.coachData = null;
					console.error("请求异常", e);
				} finally {
					this.loading = false;
				}
			},
			// 图片预览功能
			preview(index) {
				if (!this.coachData || !this.coachData.coachPicList) return;
				const urls = this.coachData.coachPicList.map(item => this.getImageUrl(item.pictureUrl));
				uni.previewImage({
					current: index,
					urls: urls
				});
			}
		}
	}
</script>

<style scoped>

</style>