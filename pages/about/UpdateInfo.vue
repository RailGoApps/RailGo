<template>
	<view class="ux-bg-grey5" style="min-height: 100vh;">
		<back-header></back-header>

		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">更新日志</text>
		</view>
		
		<view class="ux-padding">
			<view class="ux-bg-white ux-border-radius-large ux-padding">
				<view class="ux-flex ux-align-items-center">
					<image class="ux-box-shadow ux-border-radius-large" 
						:src="logoSrc"
						style="width: 100rpx; height: 100rpx;">
					</image>
					<view class="ux-pl">
						<text class="ux-bold ux-h4">RailGo</text>
						<br>
						<text style="font-size: 12px; color: grey;">版本 {{version}}</text>
					</view>
				</view>
			</view>
			
			<view class="ux-mt">
				<view v-for="(log, index) in updateLogs" :key="index" class="ux-mb-small">
					<view class="ux-bg-white ux-border-radius-large ux-padding">
						<view class="ux-flex ux-space-between ux-align-items-center ux-mb-small">
							<text class="ux-bold" style="color: #114598; font-size: 32rpx;">{{ log.version }}</text>
							<text style="font-size: 24rpx; color: #888;">{{ log.date }}</text>
						</view>
						<view v-for="(item, idx) in log.items" :key="idx" class="ux-flex ux-mb-small">
							<text style="color: #114598; margin-right: 10rpx;">•</text>
							<text style="font-size: 28rpx;">{{ item }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				version: uni.getStorageSync("versionText"),
				nowIcon: uni.getStorageSync("nowIcon") || 'crh',
				updateLogs: [
					{
						version: "v2.1.2 (20102)",
						date: "2026-12-12",
						items: [
							"Feature: 支持多语言切换",
							"Changed: 优化部分页面加载性能",
							"Feature: 车站选择页支持显示最近选择的 5 个车站",
							"Feature: 支持查看部分车站开检停检时间（实验性）",
							"Fixed: 一些已知问题"
						]
					},
					{
						version: "v2.1.1 (20101)",
						date: "2026-11-21",
						items: [
							"Feature: 铁道地图",
							"Fixed: 一些已知问题",
							"Feature: 针对大屏设备适配"
						]
					},
					{
						version: "v2.1.0 (20100)",
						date: "2026-11-09",
						items: [
							"Feature: 适配新版车次编排规则"
						]
					},
					{
						version: "v2.0.10 (20010)",
						date: "2026-11-03",
						items: [
							"Feature: 支持生成列车交路图",
							"Feature: 支持生成纪念车票",
							"Changed: 更换了Android平台启动页",
							"Fixed: 一些已知问题"
						]
					},
					{
						version: "v2.0.9 (20009)",
						date: "2026-10-24",
						items: [
							"Feature: 支持简图路径显示",
							"Feature: 支持查询车站调图数据"
						]
					},
					{
						version: "v2.0.8 (20008)",
						date: "2026-10-11",
						items: [
							"Fixed: 一些已知问题"
						]
					},
					{
						version: "v2.0.7 (20007)",
						date: "2026-10-07",
						items: [
							"Feature: 部分页面支持NFC碰一碰查询",
							"Changed: 车站车次列表、大屏换新API",
							"Feature: 支持显示车站服务提供情况",
							"Feature: 支持骨架屏、更好的加载动画",
							"Feature: 车次页正晚点大小卡切换",
							"Fixed: 一些已知问题"
							
						]
					},
					{
						version: "v2.0.6 (20006)",
						date: "2026-09-12",
						items: [
							"Fixed: 一些已知Bug",
							"Feature: 优化服务源选择流程",
							"Feature: 更好的UI"
							
						]
					},
					{
						version: "v2.0.5 (20005)",
						date: "2026-08-28",
						items: [
							"Fixed: 一些已知Bug",
							"Feature: 支持切换主页风格"
						]
					},
					{
						version: "v2.0.4 (20004)",
						date: "2026-08-13",
						items: [
							"Fixed: 一些已知Bug",
							"Feature: 鸿蒙支持切换部分图标",
							"Changed: 鸿蒙支持显示卫星星数"
						]
					},
					{
						version: "v2.0.3 (20003)",
						date: "2026-08-08",
						items: [
							"Changed: 路径地图组件",
							"Changed: 鸿蒙使用原生定位接口",
							"Fixed: 状态栏"
						]
					},
					{
						version: "v2.0.2 (20002)",
						date: "2026-07-06",
						items: [
							"Feature: 列车运行路径与实时位置模拟",
							"Feature: 列车图鉴",
							"Feature: 服务源页面支持一键自动选择接口",
							"Fixed: About页面显示错误",
							"Fixed: 首页Banner图显示不完整",
							"Fixed: 切换新图标后About页面图标不显示"
						]
					},
					{
						version: "v2.0.1 (20001)",
						date: "2026-07-03",
						items: [
							"Changed: 切换基础网关版本",
							"Feature: 允许选择服务源",
							"Feature: 新版本欢迎",
							"Feature: 新的应用图标",
							"Feature: Banner图跳转",
							"Fixed: 行程功能",
							"Fixed: 时刻表显示不完整",
							"Removed: 仅离线模式",
							"更新预告：列车图集，部分列车运行路径"
						]
					},
					{
						version: "v2.0.0 (20000)",
						date: "2026-06-29",
						items: [
							"Changed: 将车次查询接口更换至V2接口",
							"Changed: 将大屏接口更换至自有接口",
							"Fixed: 正晚点查询",
							"Feature: 点击正晚点卡片可查询更多信息"
						]
					},
					{
						version: "v1.8.1 (10801)",
						date: "2026-06-20",
						items: [
							"Feature: 更好的动车组查询功能",
							"Fixed: 座位图显示",
							"Fixed: 车次键盘卡顿"
						]
					},
					{
						version: "v1.8.0 (10800)",
						date: "2026-03-22",
						items: [
							"Feature: 显示交路类型"
						]
					},
					{
						version: "v1.7.10 (10710)",
						date: "2026-03-15",
						items: [
							"Fixed: 鸿蒙端测速",
							"Fixed: 正晚点未维护显示"
						]
					},
					{
						version: "v1.7.9 (10709)",
						date: "2026-03-07",
						items: [
							"Feature: 行程记录功能允许删除行程",
							"Fixed: 部分字段错误",
							"Changed: 修订隐私协议"
						]
					},
					{
						version: "v1.7.8 (10708)",
						date: "2026-02-23",
						items: [
							"Feature: 行程记录功能 (Beta)",
							"Changed: 安卓端测速",
							"Feature: 测速页面显示更多信息",
							"Changed: 担当查询修改为自有数据源",
							"Feature: 新增Debug及调试页",
							"Fixed: 在线模式能更新数据库的Bug"
						]
					},
					{
						version: "v1.7.5 (10705)",
						date: "2026-01-29",
																																																																																																																																																																																																																																																																																																																																				items: [
							"Feature: 新年彩蛋",
							"Feature: 赞助用户鸣谢",
							"Fixed: 部分页面背景色问题",
							"Fixed: 站到站查询页按速度排序问题"
						]
					},
					{
						version: "v1.7.4 (10704)",
						date: "2026-01-18",
						items: [
							"Feature: 列车正晚点卡片",
							"Feature: 列车查询历史记录",
							"Feature: 车型图页显示车组号"
						]
					},
					{
						version: "v1.7.3 (10703)",
						date: "2026-01-14",
						items: [
							"Feature: 公告栏说明文本动态修改",
							"Fixed: OOBE进行完毕后还可回退",
							"Changed: 移除古诗一言"
						]
					},
					{
						version: "v1.7.2 (10702)",
						date: "2026-01-11",
						items: [
							"Feature: 动车组查询字母自动大写",
							"Changed: 修改版本号命名方式",
							"Changed: 修改列车图片获取方式"
						]
					},
					{
						version: "v1.0.7.1",
						date: "2025-12-23",
						items: [
							"Feature: 站到站查询新增复兴号、智能动车组徽章显示，以及显示车型"
						]
					},
					{
						version: "v1.0.7",
						date: "2025-12-21",
						items: [
							"Feature: 新增座位图显示功能"
						]
					},
					{
						version: "v1.0.6",
						date: "2025-12-03",
						items: [
							"Feature: 车站查询新增车站周边交通信息"
						]
					}
				]
			}
		},
		computed: {
			logoSrc() {
				return `/static/icons/rg-${this.nowIcon}.png`;
			}
		},
		onShow() {
			// #ifdef APP-PLUS
			plus.navigator.setStatusBarBackground('#114598');
			// #endif
		},
		methods: {
			back: function() {
				uni.navigateBack();
			}
		}
	}
</script>

<style>
</style>
