<template>
	<view class="ux-bg-grey5" style="min-height:100vh;">
		<!-- headers begin -->
		<back-header></back-header>

		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">{{ $t('station.queryTitle') }}</text>
		</view>
		<!-- headers end -->
		<view class="ux-padding ux-bg-grey5 station-query-form">
			<view class="station-query-field">
				<text class="ux-h6">{{ $t('station.selectStation') }}</text>
				<navigator url="/pages/station/commonSelect?resultPlace=station_query_field">
					<view class="ux-bg-white ux-border-radius-small ux-padding-small ux-mt-small">
						<view class="ux-flex ux-space-between ux-align-items-center">
							<text>{{ keyword }}</text>
							<text class="icon">&#xe5c8;</text>
						</view>
					</view>
				</navigator>
			</view>

			<view v-if="isNetworkMode" class="station-query-field">
				<text class="ux-h6">{{ $t('station.date') }}</text>
				<view class="ux-bg-white ux-border-radius-small ux-mt-small">
					<uni-datetime-picker type="date" v-model="selectedDate" :start="dateRange.start" :end="dateRange.end" />
				</view>
			</view>

			<button type="primary" class="station-query-submit" hover-class="ux-tap"
				@click="jumpToResult()">{{ $t('station.search') }}</button>

			<view class="ux-text-center ux-padding-small ux-mb ux-h6 station-query-disclaimer">
				<text class="ux-bold">{{ $t('station.disclaimer') }}</text>
			</view>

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
			const today = new Date();
			const formatDate = date => {
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, "0");
				const day = String(date.getDate()).padStart(2, "0");
				return `${year}-${month}-${day}`;
			};
			const dateRange = {
				start: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 14)),
				end: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14))
			};
			return {
				keyword: "",
				callbackItem: {},
				vagueData: false,
				isNetworkMode: uni.getStorageSync("mode") === "network",
				selectedDate: formatDate(today),
				dateRange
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
			formatDate(date) {
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, "0");
				const day = String(date.getDate()).padStart(2, "0");
				return `${year}-${month}-${day}`;
			},
			back: function() {
				uni.navigateBack()
			},
			jumpToResult: function() {
				if (!this.keyword) {
					uni.showToast({
						icon: "none",
						title: this.$t('station.emptyQuery')
					});
					return;
				}
				uni.navigateTo({
					url: "/pages/station/result?keyword=" + encodeURIComponent(String(this.callbackItem.telecode)) + (this.isNetworkMode ? "&date=" + this.selectedDate.replace(/-/g, "") : "")
				})
			},
			vague: function(e) {
				this.vagueData = e.detail.value;
			}
		}
	}
</script>

<style>

	.station-query-form {
		box-sizing: border-box;
	}

	.station-query-field {
		margin-bottom: 28rpx;
	}

	.station-query-submit {
		width: 100%;
		margin: 8rpx 0 28rpx;
		background-color: #114598;
		color: #fff;
	}

	.station-query-disclaimer {
		background-color: #e9eef5;
		border: 1px solid #114598;
		border-radius: 10rpx;
		color: #114598;
	}
</style>
