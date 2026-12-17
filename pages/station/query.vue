<template>
	<view class="ux-bg-grey5" style="min-height:100vh;">
		<!-- headers begin -->
		<back-header></back-header>

		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">{{ $t('station.queryTitle') }}</text>
		</view>
		<!-- headers end -->
		<view class="ux-padding ux-bg-grey5">
			<text class="ux-h6">{{ $t('station.selectStation') }}</text>
			<navigator url="/pages/station/commonSelect?resultPlace=station_query_field">
				<view class="ux-bg-white ux-border-radius-small ux-padding-small ux-mt-small">
					<view class="ux-flex ux-space-between ux-align-items-center">
						<text>{{this.keyword}}</text>
						<text class="icon">&#xe5c8;</text>
					</view>
				</view>
			</navigator>
			<br>
			<!--
			<view>
				<switch class="ux-pb-small" color="#114598" style="transform:scale(0.7);margin-left:-1vh;" @change="vague"/>
				<text class="va">{{ $t('station.sameCityStations') }}</text>
			</view>
			-->
			<button type="primary" style="background-color:#114598;color:#ffffff;" hover-class="ux-tap"
				@click="jumpToResult()">{{ $t('station.search') }}</button>
			<br>
			<view class="ux-text-center ux-padding-small ux-mb ux-h6"
				style="background-color:#e9eef5;border:1px solid #114598;border-radius:10rpx;color:#114598;">
				<text class="ux-bold">{{ $t('station.disclaimer') }}</text>
			</view>
			<br>
			<view class="ux-flex ux-row ux-justify-content-center">
				<text class="ux-text-small ux-opacity-4">{{ $t('station.dataSource') }}</text>
			</view>
		</view>
		</view>
	
</template>

<script>
	import { preloadPages } from "@/scripts/preload.js";

	export default {
		data() {
			return {
				"keyword": "",
				"callbackItem": {},
				"vagueData": false,
			}
		},
		onShow() {
			preloadPages(['/pages/station/commonSelect?resultPlace=station_query_field']);
			let selection = uni.getStorageSync("station_query_field");
			if(!selection){
				uni.setStorageSync("station_query_field", {name: "北京", telecode: "BJP"});
				this.keyword = "北京";
				this.callbackItem = {name: "北京", telecode: "BJP"};
			}
			this.keyword = selection.name;
			this.callbackItem = selection;
		},
		methods: {
			back: function() {
				uni.navigateBack()
			},
			jumpToResult: function() {
				if (this.keyword == "") {
					uni.showToast({
						icon: "none",
						title: this.$t('station.emptyQuery')
					})
				}
				uni.navigateTo({
					url: "/pages/station/result?keyword=" + String(this.callbackItem.telecode)
				})
			},
			vague: function(e) {
				this.vagueData = e.detail.value;
			}
		}
	}
</script>

<style>

</style>