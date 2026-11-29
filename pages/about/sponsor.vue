<template>
	<view class="ux-bg-grey5" style="min-height:100vh;">
		<!-- headers begin -->
		<back-header></back-header>

		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">赞助我们</text>
		</view>
		<!-- headers end -->
		<!-- Main content -->
		<view class="ux-padding">
			<text class="ux-text-center ux-bold">
				软件的运营需要消耗较多资金，如果您有能力，欢迎赞助我们以补贴运营费用！亦或支持一下我们的周边~
			</text><br><br>
			<image src="/static/wx.png" mode="aspectFit"></image>
			<text>淘宝文创店：RailGo文创铺</text>
		</view>

	</view>
</template>

<script>
	export default {
		methods: {
			back: function() {
				uni.navigateBack()
			}
		}
	}
</script>

<style>

</style>
