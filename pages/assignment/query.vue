<template>
	<view class="ux-bg-grey5" style="height:100vh;">
		<!-- headers begin -->
		<back-header></back-header>
		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">{{ $t('assignment.title') }}</text>
		</view>
		<!-- headers end -->
		<view class="ux-padding ux-bg-grey5">
			<text class="ux-h6">{{ $t('assignment.keyword') }}</text>
			<view class="ux-bg-white ux-border-radius-small">
				<input type="text" class="ux-form-input ux-padding-small" :placeholder="$t('assignment.placeholder')"
					@input="inputData" />
			</view>
			<button type="primary" style="background-color:#114598;color:#ffffff;margin-top: 20rpx;" hover-class="ux-tap"
				@click="jumpToResult()">{{ $t('assignment.search') }}</button>
			<br>
			<view class="ux-padding-small ux-mb ux-h6 ux-text-center"
				style="background-color:#e9eef5;border:1px solid #114598;border-radius:10rpx;color:#114598;">
				<text>{{ $t('assignment.description') }}</text><br>
				<text class="ux-bold">{{ $t('assignment.disclaimer') }}</text><br>
				<text class="ux-bold">{{ $t('assignment.offlineUnavailable') }}</text>
			</view>
			<br>
			<view class="ux-flex ux-row ux-justify-content-center">
				<text class="ux-text-small ux-opacity-4">{{ $t('assignment.source') }}</text>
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
			plus.navigator.setStatusBarBackground('#eeeeee');
		},
		methods: {
			back: function() {
				uni.navigateBack()
			},
			jumpToResult: function() {
				if (this.keyword == "") {
					uni.showToast({
						icon: "none",
						title: this.$t('assignment.emptyKeyword')
					});
					return;
				}
				if (uni.getStorageSync("ol")) {
					uni.showToast({
						icon: "none",
						title: this.$t('assignment.offlineUnavailable')
					});
					return;
				}
				uni.navigateTo({
					url: "/pages/assignment/result?keyword=" + this.keyword 
				});
			},
			inputData: function(e) {
				this.keyword = e.detail.value;
			},
			futureData: function(e){
				this.future = e.detail.value;
			}
		}
	}
</script>

<style>

</style>