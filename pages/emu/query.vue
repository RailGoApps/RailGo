<template>
	<view class="ux-bg-grey5" style="min-height:100vh;">
		<back-header></back-header>
		<view class="ux-pl ux-pr ux-pt ux-pb-none" style="padding-top: 0px;"> 
			<text class="ux-h2">{{ $t('emu.title') }}</text>
		</view>
		
		<view class="ux-pl ux-pr ux-pb" style="margin-top: 20rpx;"> 
			
			<view style="margin-top: 15rpx;">
				<text class="ux-h6 ux-mt-medium">{{ $t('emu.keyword') }}</text>
				<view class="ux-bg-white ux-border-radius-small">
					<input 
						type="text" 
						class="ux-form-input ux-padding-small" 
						:placeholder="$t('emu.placeholder')"
						:value="keyword"
						@input="inputData" 
					/>
				</view>
			</view>
			
			<button type="primary" style="background-color:#114598;color:#ffffff;margin-top: 40rpx;" hover-class="ux-tap"
				@click="jumpToResult()">{{ $t('emu.search') }}</button>
			<br>
			
			<view class="ux-padding-small ux-mb ux-h6 ux-text-center info-box">
				<text>{{ $t('emu.queryDescription') }}<br>{{ $t('emu.couplingDescription') }}<br></text>
				<text class="ux-bold">{{ $t('emu.operationDisclaimer') }}</text><br>
			</view>

			<br>
			<view class="ux-flex ux-row ux-justify-content-center">
				<text class="ux-text-small ux-opacity-4">{{ $t('emu.source') }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				"keyword": ""
			}
		},
		onShow() {
			// #ifdef APP-PLUS
			plus.navigator.setStatusBarBackground('#114598'); 
			// #endif
		},
		methods: {
			back: function() {
				uni.navigateBack()
			},
			jumpToResult: function() {
				if (this.keyword.trim() == "") {
					uni.showToast({
						icon: "none",
						title: this.$t('emu.emptyKeyword')
					});
					return;
				}
				// 检查离线模式
				if (uni.getStorageSync("ol")) {
					uni.showToast({
						icon: "none",
						title: this.$t('emu.offlineUnavailable')
					});
					return;
				}

				
				let url = "";	
				
				url = "/pages/emu/result?keyword=" + this.keyword;
				
				uni.navigateTo({
					url: url
				});
			},
			inputData: function(e) {
				this.keyword = e.detail.value.toUpperCase();
			},
		}
	}
</script>

<style scoped>
.info-box {
	background-color:#e9eef5;
	border:1px solid #114598;
	border-radius:10rpx;
	color:#114598;
	line-height: 1.6;
}
</style>