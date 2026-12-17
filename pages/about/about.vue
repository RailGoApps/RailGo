<template>
	<view class="ux-bg-grey5" style="min-height: 100vh; position: relative;">
		<back-header></back-header>

		<uni-popup ref="reset_oobe_dialog" type="dialog">
			<uni-popup-dialog :cancelText="$t('common.cancel')" :confirmText="$t('common.confirm')" :title="$t('common.hint')" :content="$t('about.resetConfirm')"
				@confirm="confirmResetOobe"></uni-popup-dialog>
		</uni-popup>

		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">{{ $t('about.title') }}</text>
		</view>
		<view class="ux-padding">
			<view class="ux-flex ux-space-around">
				<view class="app-card-tab" :style="'background:' + appCardColor + ';border-top-left-radius:10rpx; border-bottom-left-radius:10rpx;'">
					&nbsp;&nbsp;
				</view>
				<view class="ux-padding ux-bg-white" style="width:99999rpx;">
					<view class="ux-flex ux-align-items-center">
						<view>
							<image src="@/static/index-logo.png" mode="widthFix" style="width:300rpx;"></image>
						</view>
						<view class="ux-pl">
							<text class="ux-bold app-card-ver" :style="'color:' + appCardColor">v{{ appVersion }}</text>
							<br>
							<text>Build {{ appVersionCode }}</text>
							<!--
										<view class="ux-flex ux-align-items-center">
											<image class="ux-box-shadow ux-border-radius-large" :src="logoSrc"
												style="width: 140rpx; height: 140rpx;"
												@click="onLogoClick"
												@longpress="onLogoLongPress"></image><br />
											<view class="ux-pl">
												<text class="ux-bold ux-h4">RailGo</text>
												<br>
												<text style="font-size: 12px; color: grey;" @click="add">Version {{version}}</text><br>
											</view>
						-->
						</view>
					</view>


				</view>
				<view class="app-card-tab" :style="'background:' + appCardColor + ';border-top-right-radius:10rpx; border-bottom-right-radius:10rpx;'">
					&nbsp;&nbsp;</view>
			</view>

			<view class="ux-bg-grey5">
				<uni-section :title="$t('about.settings')" type="line" style="background-color: transparent;"
					title-font-size="28rpx"></uni-section>
				<view class="ux-th ux-bg-white ux-border-radius-large ux-padding">
					<picker :range="languageOptions" range-key="label" :value="languageIndex" @change="changeLanguage">
						<view class="ux-flex ux-space-between ux-align-items-center language-setting">
							<view>
								<text>{{ $t('language.title') }}</text><br>
								<text class="ux-text-small ux-color-grey1">{{ $t('language.description') }}</text>
							</view>
							<view class="language-value">
								<text>{{ languageOptions[languageIndex].label }}</text>
								<text class="icon ux-color-grey1">&#xe5c8;</text>
							</view>
						</view>
					</picker>
					<uv-divider></uv-divider>
					<text>{{ $t('about.queryMode') }}</text>
					<view class="ux-flex ux-rows ux-wrap ux-space-between ux-mt-small">
						<view class="ux-th ux-border-radius-large ux-padding ux-mr-small" style="flex:auto;width:1rpx;"
							:style="modeDisplayOnline" @click="changeConfigBox({detail:{value:'ONLINE'}},'mode')">
							<text class="ux-text">{{ $t('about.online') }}</text>
							<br>
							<text class="ux-text-small ux-opacity-8">{{ $t('about.onlineDescription') }}</text>
							<br><br>
							<view class="ux-text-right">
								<radio :checked="this.config.mode == 'ONLINE'" active-background-color="#114598"
									active-border-color="#114598"
									@click="changeConfigBox({detail:{value:'ONLINE'}},'mode')"></radio>
							</view>
						</view>
						<view class="ux-th ux-border-radius-large ux-padding ux-ml-small" style="flex:auto;width:1rpx;"
							:style="modeDisplayLocal" @click="changeConfigBox({detail:{value:'LOCAL'}},'mode')">
							<text class="ux-text">{{ $t('about.offline') }}</text>
							<br>
							<text class="ux-text-small ux-opacity-8">{{ $t('about.offlineDescription') }}</text>
							<br><br>
							<view class="ux-text-right ux-mr-small">
								<radio :checked="this.config.mode == 'LOCAL'" active-background-color="#114598"
									active-border-color="#114598"
									@click="changeConfigBox({detail:{value:'LOCAL'}},'mode')"></radio>
							</view>
						</view>
					</view>
					<uv-divider></uv-divider>
					<view hover-class="ux-tap" @click="goIndividuation">
						<view class="ux-flex ux-space-between ux-align-items-center">
							<view>
								<text>{{ $t('about.personalization') }}</text>
								<br>
								<text class="ux-text-small ux-color-grey1">{{ $t('about.personalizationDescription') }}</text>
							</view>
							<text class="icon ux-color-grey1">&#xe5c8;</text>
						</view>
					</view>
					<uv-divider></uv-divider>
					<view hover-class="ux-tap" @click="goSource">
						<view class="ux-flex ux-space-between ux-align-items-center">
							<view>
								<text>{{ $t('about.source') }}</text>
								<br>
								<text class="ux-text-small ux-color-grey1">{{ $t('about.sourceDescription') }}</text>
							</view>
							<text class="icon ux-color-grey1">&#xe5c8;</text>
						</view>
					</view>
				</view>
				<uni-section :title="$t('about.information')" type="line" style="background-color: transparent;"
					title-font-size="28rpx"></uni-section>
				<navigator url="/pages/about/eula" class="ux-th ux-bg-white ux-border-radius-large ux-padding">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-small">{{ $t('about.terms') }}</text>
						<text class="ux-text-small ux-color-grey1"><text class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				<navigator url="/pages/about/privacy"
					class="ux-th ux-bg-white ux-border-radius-large ux-padding ux-mt-small">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-small">{{ $t('about.privacy') }}</text>
						<text class="ux-text-small ux-color-grey1"><text class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				<navigator url="/pages/about/member"
					class="ux-th ux-bg-white ux-border-radius-large ux-padding ux-mt-small">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-small">{{ $t('about.credits') }}</text>
						<text class="ux-text-small ux-color-grey1"><text class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				<navigator url="/pages/about/friend"
					class="ux-th ux-bg-white ux-border-radius-large ux-padding ux-mt-small">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-small">{{ $t('about.friends') }}</text>
						<text class="ux-text-small ux-color-grey1"><text class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				<navigator url="/pages/about/sponsor"
					class="ux-th ux-bg-white ux-border-radius-large ux-padding ux-mt-small">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-left ux-text-small">{{ $t('about.sponsor') }}</text>
						<text class="ux-text-right ux-text-small ux-color-grey1"><text
								class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				<navigator url="/pages/about/UpdateInfo"
					class="ux-th ux-bg-white ux-border-radius-large ux-padding ux-mt-small">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-left ux-text-small">{{ $t('about.changelog') }}</text>
						<text class="ux-text-right ux-text-small ux-color-grey1"><text
								class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				<!-- #ifdef APP-PLUS || APP-HARMONY -->
				<navigator url="/pages/update/db"
					class="ux-th ux-bg-white ux-border-radius-large ux-padding ux-mt-small">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-left ux-text-small">{{ $t('about.update') }}</text>
						<text class="ux-text-right ux-text-small ux-color-grey1"><text
								class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				<!-- #endif -->
				<!--
				<navigator v-if="count >= 10" url="/pages/about/egg"
					class="ux-th ux-bg-white ux-border-radius-large ux-padding ux-mt-small">
					<view class="ux-flex ux-space-between">
						<text class="ux-text-left ux-text-small">达速跨越北京北站！</text>
						<text class="ux-text-right ux-text-small ux-color-grey1"><text
								class="icon">&#xe5c8;</text></text>
					</view>
				</navigator>
				-->
			</view>

			<view style="margin-top: 50rpx; text-align: center;">
				<text class="ux-color-grey2" style="font-size: 23rpx;">赣ICP备2023000786号-2A</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { languages, getLanguagePreference, setLanguage } from '@/locale';
	import {
		uniGet
	} from "@/scripts/req";

	// 读取 App 版本信息：getAppBaseInfo（uni-app 3.4.13+）优先，回退 getSystemInfoSync
	function readAppVersion() {
		try {
			const info = (typeof uni.getAppBaseInfo === 'function') ?
				uni.getAppBaseInfo() : uni.getSystemInfoSync();
			return {
				appVersion: info.appVersion || '',
				appVersionCode: info.appVersionCode || ''
			};
		} catch (e) {
			return {
				appVersion: '',
				appVersionCode: ''
			};
		}
	}

	export default {
		data() {
			const appVer = readAppVersion();
			return {
				languagePreference: getLanguagePreference(),
				appVersion: appVer.appVersion,
				appVersionCode: appVer.appVersionCode,
				count: 0,
				version: uni.getStorageSync("versionText"),
				offline: uni.getStorageSync("offlineDataVersionText"),
				error: uni.getStorageSync("DBerror"),
				qq: '',
				key: '',
				nowIcon: uni.getStorageSync("nowIcon") || 'crh',
				config: {
					mode: "LOCAL"
				},
				sources: {},
			};
		},
		computed: {
			languageOptions() {
				return languages.map(language => ({ ...language, label: language.value === 'auto' ? this.$t('language.system') : language.label }));
			},
			languageIndex() {
				return this.languageOptions.findIndex(language => language.value === this.languagePreference);
			},
			logoSrc() {
				return `/static/icons/rg-${this.nowIcon}.png`;
			},
			// 顶部应用卡片配色：在线模式主题蓝，离线模式金色
			appCardColor: function() {
				return this.config.mode == 'ONLINE' ? '#114598' : '#eeba67';
			},
			modeDisplayOnline: function() {
				return 'border: 2rpx solid' + (this.config.mode == "ONLINE" ? '#114598;' : '#f5f7f8;');
			},
			modeDisplayLocal: function() {
				return 'border: 2rpx solid' + (this.config.mode == "LOCAL" ? '#114598;' : '#f5f7f8;');
			}
		},
		onShow() {
			// #ifdef APP-PLUS
			plus.navigator.setStatusBarBackground('#114598');
			// #endif

			this.qq = uni.getStorageSync('qq');
			this.key = uni.getStorageSync('key');
			this.nowIcon = uni.getStorageSync("nowIcon") || 'crh';
			// 唯一数据源：独立 mode 键（'network'/'local'），不再依赖 config 对象
			const storedMode = uni.getStorageSync("mode");
			// #ifdef APP-HARMONY
			this.config.mode = storedMode === 'local' ? 'LOCAL' : 'ONLINE';
			// #endif
			// #ifndef APP-HARMONY
			this.config.mode = storedMode === 'network' ? 'ONLINE' : 'LOCAL';
			// #endif

			this.fetchSources();
		},
		methods: {
			changeLanguage(event) {
				const value = this.languageOptions[Number(event.detail.value)].value;
				this.languagePreference = value;
				setLanguage(value);
			},
			fetchSources: async function() {
				try {
					const resp = await uniGet('https://gateway.zenglingkun.cn/api/v2/service_endpoints');
					if (resp && resp.data && Array.isArray(resp.data)) {
						this.sources["main_v1"] = resp.data[0].train;
						this.sources["main_v2"] = resp.data[1].train_v2;
						this.sources["gateway"] = resp.data[13].notice;
						this.sources["resource"] = resp.data[14].tp;
					}
				} catch (e) {
					console.error('获取服务端点失败:', e);
				}
			},
			add: function() {
				this.count += 1
			},
			onLogoClick: function() {
				this.iconClickCount += 1;
				console.log('Icon 点击次数:', this.iconClickCount);
			},
			onLogoLongPress: function() {
				console.log('Icon 长按，当前点击次数:', this.iconClickCount);
				if (this.iconClickCount >= 3) {
					// 点击次数达到3次，显示警告提示
					uni.showToast({
						title: '本页面信息供开发者优化，请不要将本页信息发给你不信任的人',
						duration: 3000,
						position: 'bottom'
					});

					// 延迟跳转到 Debug 页面
					setTimeout(() => {
						uni.navigateTo({
							url: '/pages/debug/debug'
						});
					}, 500);
				}
				// 重置点击计数
				this.iconClickCount = 0;
			},
			resetOobe: function() {
				this.$refs.reset_oobe_dialog.open();
			},
			confirmResetOobe: function() {
				uni.setStorageSync("oobe", false);
				uni.reLaunch({
					url: '/pages/oobe/welcome'
				});
			},
			changeConfigBox: function(v, tag) {
				// #ifdef APP-HARMONY
				if (tag === 'mode' && v.detail.value === 'LOCAL' && !(uni.getStorageSync('offlineDataVersion') > 0)) {
					uni.navigateTo({ url: '/pages/oobe/download' });
					return;
				}
				// #endif
				this.config[tag] = v.detail.value;
				// 统一写入独立 mode 键（查询链路 / OOBE / App.vue 均读此键）
				if (tag === 'mode') {
					uni.setStorageSync("mode", v.detail.value === 'ONLINE' ? 'network' : 'local');
				}
			},
			goIndividuation: function() {
				uni.navigateTo({
					url: '/pages/about/individuation'
				});
			},
			goSource: function() {
				uni.navigateTo({
					url: '/pages/about/source'
				});
			},
		}
	}
</script>

<style>
	.language-setting { min-height: 56px; gap: 16px; }
	.language-setting > view:first-child { flex: 1; min-width: 0; }
	.language-value { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
	/* 顶部应用卡片配色随模式动态过渡 */
	.app-card-tab {
		transition: background 0.8s ease;
	}
	.app-card-ver {
		transition: color 0.8s ease;
	}
</style>