<template>
	<view class="result-page ux-bg-grey5" style="min-height:100vh;">
	<back-header></back-header>
		<view class="ux-padding" style="padding-top: 0px;">
			<text class="ux-h2">{{ $t('train.queryTitle') }}</text>
			<br><br>
			<text class="ux-text-small ux-opacity-5">{{ $t('train.trainCount', { count: showData.length }) }}</text>
			<view v-if="isVague" class="ux-text-small ux-opacity-5 ux-color-primary ux-mt-small">
				<text class="icon">&#xe88e;</text>&nbsp;{{ $t('train.sameCityResults') }}
			</view>
		</view>
		<view class="ux-pl ux-pr ux-pb">
			<view class="ux-padding-small ux-h6 ux-text-center"
				style="background-color:#e9eef5;border:1px solid #114598;border-radius:10rpx;color:#114598;">
				<text class="ux-bold">{{ $t('train.operatorDisclaimer') }}</text>
			</view>
			<br>
			<view class="ux-flex">
				<button class="ux-flex1 ux-mr-small ux-bg-primary ux-color-white" size="mini" @click="openSortMenu()">
					<view class="ux-flex ux-align-items-center ux-justify-content-center">
						<text class="icon">&#xe164;</text>&nbsp;{{ $t('train.sort') }}
					</view>
				</button>
				<button class="ux-flex1 ux-ml-small ux-bg-primary ux-color-white" size="mini" @click="openFilterMenu()">
					<view class="ux-flex ux-align-items-center ux-justify-content-center">
						<text class="icon">&#xe06d;</text>&nbsp;{{ $t('train.filter') }}
					</view>
				</button>
			</view>
			<br>
			<view class="sts-results-grid">
			<navigator v-for="(item, index) in this.showData" :key="index"
				:url="'/pages/train/trainResult?keyword='+item.number+'&date='+this.date">
				<view class="ux-bg-white ux-border-radius ux-mb-small ux-flex">
					<view style="border-bottom-left-radius: 10rpx; border-top-left-radius:10rpx;"
						:style="'background-color:'+this.colorMap[item.number[0]]">
						&nbsp;&nbsp;
					</view>
					<view class="sts-train-body ux-flex ux-align-items-center ux-space-between ux-pr ux-pt ux-pb ux-pl-small"
						style="width:100%;">
						<view>
							<text class="consolas" style="font-size:45rpx;">
								{{item.timetable[item.fromPos].depart}}
							</text>
							<br>
							<text class="ux-text-small">
								{{item.timetable[item.fromPos].station}}
							</text>
						</view>
						<view class="sts-train-center ux-text-center">
							<view class="ux-flex ux-align-items-center ux-justify-content-center">
								<text class="consolas" style="font-size:40rpx;">
									{{item.numberKind + item.numberFull.join("/").replace(item.numberKind, "").replace(item.numberKind, "")}}
								</text>
								<view v-if="getFuxingColor(item.car)" 
									:style="{backgroundColor: getFuxingColor(item.car)}"
									style="width: 32rpx; height: 32rpx; line-height: 32rpx; border-radius: 4rpx; margin-left: 8rpx; display: flex; align-items: center; justify-content: center;">
									<text style="color: white; font-size: 20rpx; font-weight: bold;">{{ $t('train.fuxingBadge') }}</text>
								</view>
								<view v-if="isSmartTrain(item.car)" 
									style="background-color: #FFD700; width: 32rpx; height: 32rpx; line-height: 32rpx; border-radius: 4rpx; margin-left: 4rpx; display: flex; align-items: center; justify-content: center;">
									<text style="color: #432c00; font-size: 20rpx; font-weight: bold;">{{ $t('train.smartBadge') }}</text>
								</view>
							</view>
							<view style="border-top: 0.1rpx solid #757575;width:clamp(80px, 24vw, 180px);margin: 5rpx 0;"></view>
							
							<view class="ux-flex ux-justify-content-center ux-align-items-center ux-opacity-5">
								<text class="ux-text-small">{{ formatPassTime(item.passTime) }}</text>
								<text v-if="item.car" class="consolas ux-ml-small ux-opacity-9" style="font-size: 24rpx;">{{item.car}}</text>
							</view>
						</view>
						<view>
							<view class="ux-flex ux-align-items-start">
								<text class="consolas" style="font-size:45rpx;">
									{{item.timetable[item.toPos].arrive}}
								</text>
								<text v-if="item.timetable[item.toPos].day - item.timetable[item.fromPos].day!=0"
									style="font-size:20rpx">
									+{{item.timetable[item.toPos].day - item.timetable[item.fromPos].day}}
								</text>
							</view>
							<text class="ux-text-small">
								{{item.timetable[item.toPos].station}}
							</text>
						</view>
					</view>
				</view>
			</navigator>
			</view>
			<br>
			<view class="ux-flex ux-row ux-justify-content-center">
				<text class="ux-text-small ux-opacity-4">{{ $t('train.dataSource') }}</text>
			</view>
		</view>
		<railgo-loader></railgo-loader>
	</view>
	<uni-popup ref="error_noky" border-radius="10rpx 10rpx 0 0">
		<uni-popup-dialog :cancelText="$t('common.cancel')" :confirmText="$t('common.confirm')" :title="$t('train.noMatchingTrains')" :content="$t('train.noPassengerStops')" @close="back"
			@confirm="back"></uni-popup-dialog>
	</uni-popup>
	<uni-popup ref="error_nosuch" border-radius="10rpx 10rpx 0 0">
		<uni-popup-dialog :cancelText="$t('common.cancel')" :confirmText="$t('common.confirm')" :title="$t('train.noMatchingTrains')" :content="$t('train.noDirectTrains')" @close="back"
			@confirm="back"></uni-popup-dialog>
	</uni-popup>
	<uni-popup ref="menu_sort" border-radius="10rpx 10rpx 0 0">
		<view class="popup-content">
			<view class="ux-bg-white ux-padding ux-border-radius" style="width:70vw;">
				<text class="ux-h4">{{ $t('train.trainSort') }}</text>
				<br>
				<radio-group class="ux-mt-small" @change="radioSortChange">
					<radio color="#114598" value="departure" class="ux-mr ux-mt-small"
						:checked="this.sortState=='departure'">
						<text class="ux-text-small">{{ $t('train.sortDeparture') }}</text>
					</radio>
					<br>
					<radio color="#114598" value="arrival" class="ux-mr ux-mt-small"
						:checked="this.sortState=='arrival'">
						<text class="ux-text-small">{{ $t('train.sortArrival') }}</text>
					</radio>
					<br>
					<radio color="#114598" value="speed" class="ux-mr ux-mt-small" :checked="this.sortState=='speed'">
						<text class="ux-text-small">{{ $t('train.sortSpeed') }}</text>
					</radio>
				</radio-group>
			</view>
		</view>
	</uni-popup>
	<uni-popup ref="menu_filter" border-radius="10rpx 10rpx 0 0">
		<view class="popup-content">
			<view class="ux-bg-white ux-padding ux-border-radius" style="width:70vw;">
				<text class="ux-h4">{{ $t('train.trainFilter') }}</text>
				<br>
				<checkbox-group class="ux-mt-small" @change="radioFilterChange">
					<view class="ux-flex ux-space-between">
						<checkbox color="#114598" value="G" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('G')">
							<text class="ux-text-small">{{ $t('train.kindHighSpeed') }}</text>
						</checkbox>
						<checkbox color="#114598" value="D" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('D')">
							<text class="ux-text-small">{{ $t('train.kindEmu') }}</text>
						</checkbox>
						<checkbox color="#114598" value="C" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('C')">
							<text class="ux-text-small">{{ $t('train.kindIntercity') }}</text>
						</checkbox>
					</view>
					<view class="ux-flex ux-space-between">
						<checkbox color="#114598" value="Z" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('Z')">
							<text class="ux-text-small">{{ $t('train.kindDirect') }}</text>
						</checkbox>
						<checkbox color="#114598" value="T" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('T')">
							<text class="ux-text-small">{{ $t('train.kindExpress') }}</text>
						</checkbox>
						<checkbox color="#114598" value="K" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('K')">
							<text class="ux-text-small">{{ $t('train.kindFast') }}</text>
						</checkbox>
					</view>
					<view class="ux-flex ux-space-between">
						<checkbox color="#114598" value="12345678" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('1')">
							<text class="ux-text-small">{{ $t('train.kindOrdinary') }}</text>
						</checkbox>
						<checkbox color="#114598" value="S" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('S')">
							<text class="ux-text-small">{{ $t('train.kindRegional') }}</text>
						</checkbox>
						<checkbox color="#114598" value="LY" class="ux-mr ux-mt-small"
							:checked="this.filterTypeState.includes('L')">
							<text class="ux-text-small">{{ $t('train.kindOther') }}</text>
						</checkbox>
					</view>
				</checkbox-group>
			</view>
		</view>
	</uni-popup>
</template>

<script>
	import { queryMainKey } from "@/scripts/jsonDB.js";
	import { doQuery } from "@/scripts/sqlite.js";
	import { toRaw } from "@vue/reactivity";
	import { KEYS_STRUCT_STATIONS, KEYS_STRUCT_TRAINS, TRAIN_KIND_COLOR_MAP } from "@/scripts/config.js";
	import { uniGet } from "@/scripts/req";
	import { showLoader, hideLoader } from "@/scripts/loader.js";
	import RailgoLoader from "@/components/railgo-loader/railgo-loader.vue";

	export default {
		components: {
			RailgoLoader
		},
		data() {
			return {
				"keyword": "",
				"date": "",
				"from": "",
				"to": "",
				"data": [],
				"showData": [],
				"colorMap": TRAIN_KIND_COLOR_MAP,
				"sortState": "departure",
				"filterTypeState": "GDCZTK12345678SLY",
				"isVague": false 
			}
		},
		onLoad(options) {
			this.from = options.from;
			this.to = options.to;
			this.date = options.date;
			this.isVague = options.city === 'true'; 
			const c = uni.getStorageSync("search");
			uni.setStorage({ key: 'search', data: c + 1 });
			this.fillInData();
		},
		onShow() {
			// #ifdef APP-PLUS
			plus.navigator.setStatusBarBackground('#114598');
			// #endif
		},
		methods: {
			formatPassTime(value) {
				const match = String(value || '').match(/^(d+)(?:h|时)(?:(d+)(?:m|分))?$/i);
				if (match) {
					const [, hours, minutes] = match;
					return minutes === undefined
						? this.$t('train.durationHours', { hours })
						: this.$t('train.durationHoursMinutes', { hours, minutes });
				}
				const short = String(value || '').match(/^(d+)(?:m|分)$/i);
				return short ? this.$t('train.durationMinutes', { minutes: short[1] }) : value;
			},
			back: function() { uni.navigateBack() },
			getFuxingColor: function(car) {
				if (!car) return null;
				const match = car.match(/^CR(\d+)/);
				if (!match) return null;
				const num = parseInt(match[1]);
				if (num === 400 || num === 450) return '#e53935';
				if (num === 300 || num === 350) return '#fb8c00';
				if (num === 200 || num === 250) return '#43a047';
				return '#fbc02d';
			},
			isSmartTrain: function(car) {
				if (!car) return false;
				const smartModels = [
					'CR400AF-S', 'CR400AF-Z', 'CR400AF-AS', 'CR400AF-AE', 
					'CR400AF-BS', 'CR400BF-BS', 'CR400BF-S'
				];
				return smartModels.some(model => car.includes(model));
			},
			fillInData: async function() {
				const mode = uni.getStorageSync("mode");
				if (mode == "network") {
					try {
						showLoader(this.$t('train.loading'));
						const trainBase = uni.getStorageSync('service_source_train') || 'https://data.railgo.zenglingkun.cn';
						let apiUrl = trainBase + `/api/train/sts_query?from=${this.from}&to=${this.to}&date=${this.date}`;
						if (this.isVague) apiUrl += "&city=true";
						const resp = await uniGet(apiUrl);
						if (resp.data.error) {
							hideLoader();
							this.$refs.error_noky.open();
							return;
						}
						this.data = resp.data;
						this.showData = this.data;
						this.radioSortChange({ detail: { value: "departure" } });
						hideLoader();
					} catch (e) { hideLoader(); }
				} else {
					try {
						showLoader(this.$t('train.loading'));
						let fromStn = toRaw(await doQuery("SELECT trainList FROM stations WHERE telecode='" + this.from + "'", ["trainList"]))[0];
						let toStn = toRaw(await doQuery("SELECT trainList FROM stations WHERE telecode='" + this.to + "'", ["trainList"]))[0];
						if (!fromStn || !toStn) { hideLoader(); this.$refs.error_noky.open(); return; }
						let all = toRaw(await doQuery(
							"SELECT code, number, numberFull, numberKind, timetable, rundays, car FROM trains WHERE number IN ('" +
							fromStn.trainList.filter(i => toStn.trainList.includes(i)).join("','") + "')", 
							["code", "number", "numberFull", "numberKind", "timetable", "rundays", "car"]
						));
						all.forEach((k) => {
							let fromPos = -1; let toPos = -1;
							if (!k.rundays.includes(this.date)) return;
							for (let i = 0; i < k.timetable.length; i++) {
								if (k.timetable[i].stationTelecode == this.from) fromPos = i;
								if (k.timetable[i].stationTelecode == this.to) { toPos = i; break; }
							}
							if (fromPos != -1 && toPos != -1) {
								k.fromPos = fromPos; k.toPos = toPos;
								k.passTime = this.calculateTimeDifference(k.timetable[k.fromPos].depart, k.timetable[k.toPos].arrive, k.timetable[k.toPos].day - k.timetable[k.fromPos].day);
								this.data.push(k);
							}
						});
						this.showData = this.data;
						this.radioSortChange({ detail: { value: "departure" } });
						hideLoader();
					} catch (e) { hideLoader(); }
				}
			},
			calculateTimeDifference: function(startTime, endTime, daysLater) {
				const [sH, sM] = startTime.split(':').map(Number);
				const [eH, eM] = endTime.split(':').map(Number);
				let diff = (eH * 60 + eM + (daysLater * 1440)) - (sH * 60 + sM);
				return `${Math.floor(diff / 60)}h${(diff % 60).toString().padStart(2, '0')}m`;
			},
			openSortMenu: function() { this.$refs.menu_sort.open(); },
			openFilterMenu: function() { this.$refs.menu_filter.open(); },
			radioSortChange: function(e) {
				this.sortState = e.detail.value;
				if (this.sortState === "speed") {
					this.showData = this.data.sort((a, b) => {
						const getMinutes = (t) => {
							if (!t) return 0;
							const m = t.match(/(\d+)(h|时)(?:(\d+)(m|分))?/);
							return m ? (parseInt(m[1]) * 60 + (parseInt(m[3]) || 0)) : 0;
						};
						return getMinutes(a.passTime) - getMinutes(b.passTime);
					});
				} else if (this.sortState === "departure") {
					this.showData = this.data.sort((a, b) => a.timetable[a.fromPos].depart > b.timetable[b.fromPos].depart ? 1 : -1);
				} else if (this.sortState === "arrival") {
					this.showData = this.data.sort((a, b) => {
						const aT = this.timeToMinutes(a.timetable[a.toPos].arrive) + (a.timetable[a.toPos].day * 1440);
						const bT = this.timeToMinutes(b.timetable[b.toPos].arrive) + (b.timetable[b.toPos].day * 1440);
						return aT - bT;
					});
				}
				if(this.$refs.menu_sort) this.$refs.menu_sort.close();
			},
			timeToMinutes: function(t) {
				const [h, m] = t.split(':').map(Number);
				return h * 60 + m;
			},
			radioFilterChange: function(e) {
				this.filterTypeState = e.detail.value.join("");
				this.showData = this.data.filter(i => e.detail.value.includes(i.number.charAt(0)));
			}
		}
	}
</script>

<style>
	.sts-results-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: 20rpx;
	}

	.sts-results-grid > navigator,
	.sts-results-grid > navigator > view,
	.sts-train-body,
	.sts-train-center {
		min-width: 0;
	}

	.sts-train-body {
		box-sizing: border-box;
		flex: 1;
	}

	@media (min-width: 768px) {
		.sts-results-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.sts-train-center { flex: 1; margin: 0 12px; }
		.sts-train-center > view { flex-wrap: wrap; }
		.sts-train-center > view[style*="border-top"] { width: 100% !important; }
		.sts-train-body { padding-top: 12px; padding-bottom: 12px; }
	}

	.sticky-back {
		position: sticky;
		top: var(--status-bar-height);
		z-index: 999;
		height: 60rpx;
		line-height: 80rpx;
		padding-left: 30rpx;
		padding-bottom: 18rpx;
	}
</style>