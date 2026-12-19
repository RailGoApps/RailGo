<template>
	<view class="result-page ux-bg-grey5" style="min-height:100vh;">
		<back-header></back-header>
		<railgo-nfc></railgo-nfc>
		<view class="ux-padding station-workspace">
			<scroll-view :show-scrollbar="false" class="station-sidebar" :scroll-y="isWide" :style="isWide ? { height: paneHeight + 'px' } : {}">
			<!-- 头部卡片骨架屏 -->
			<view v-if="headerSkeleton" class="ux-bg-white ux-border-radius sk-header">
				<view class="sk-row sk-header-top" style="justify-content: space-between;">
					<view>
						<view class="sk-row">
							<skeleton w="70rpx" h="24rpx" mr="12rpx" />
							<skeleton w="70rpx" h="24rpx" mr="0" />
						</view>
						<skeleton w="140rpx" h="20rpx" mt="16rpx" />
					</view>
					<view style="display:flex;flex-direction:column;align-items:flex-end;">
						<skeleton w="200rpx" h="40rpx" />
						<skeleton w="140rpx" h="20rpx" mt="14rpx" mr="0" />
					</view>
				</view>
				<!-- 底部电报码条：通栏贴边，与真实卡片一致，避免看起来像压住了下方内容 -->
				<view class="sk-header-bar">
					<skeleton w="100%" h="100%" radius="0" mr="0" tone="dark" />
				</view>
			</view>

			<view v-else class="ux-bg-white ux-border-radius">
				<view class="ux-pl ux-pr ux-pb-small ux-pt ux-flex ux-align-items-center ux-justify-content-center">
					<view>
						<view class="ux-flex ux-align-items-center ux-justify-content-end">
							<view v-for="(tag,i) in data.type" :key="i">
								<text class="ux-badge ux-color-white ux-mr-small"
									:style="'background-color:'+badgeFlag[tag]">{{ badgeLabels[tag] ? $t(badgeLabels[tag]) : tag }}</text>
							</view>
						</view>
						<view class="ux-mr-small ux-text-right">
							<text v-if="data.city" class="ux-text-small ux-opacity-7">
								{{ data.city || '' }}
								<br>
							</text>
						</view>
					</view>
					<view>
						<text class="ux-h3">{{ $t('station.stationWithName', { name: data.name }) }}</text><br>
						<text class="ux-text-small">{{data.pinyin}} Station</text>
					</view>
				</view>
				<view class="ux-flex ux-space-between ux-color-white ux-pt-small ux-pb-small ux-pl ux-pr ux-text-small"
					style="border-bottom-left-radius:10rpx;border-bottom-right-radius:10rpx;"
					:style="'background-color:'+(Array.isArray(data.type) && data.type.includes('客') ? '#114598' : (Array.isArray(data.type) && data.type.includes('货')? '#eeba67': '#85929e'))">
					<text>{{data.pinyinTriple}}/-{{data.telecode}}</text>
					<text>{{ $t('station.jurisdiction', { bureau: data.bureau || '', division: data.belong || '' }) }} <template
							v-if="data.level && data.level !== '未知'">&nbsp;{{ $t('station.stationLevel', { level: stationLevelLabels[data.level] ? $t(stationLevelLabels[data.level]) : data.level }) }}</template></text>
				</view>
			</view>

			<!-- 车站类型确定前不渲染选项卡，避免“路线”等临时标签闪现 -->
			<view v-if="!headerSkeleton && !isWide" class="ux-flex ux-justify-content-center">
				<uv-tabs :list="displayTopTabs" :current="selectIndex" lineWidth="60" lineColor="#114598" :activeStyle="{
							color: '#303133',
							fontWeight: 'bold',
							transform: 'scale(1.05)'
				    	}" :inactiveStyle="{
							color: '#606266',
							transform: 'scale(1)'
						}" itemStyle="height: 34px;padding-left:30px;padding-right:30px;" class="ux-mt-small"
					@click="tabChange"></uv-tabs>
			</view>

			<view v-show="isWide || activeTabName === '交通'" class="ux-pt station-traffic">
				<uni-section v-if="isWide && trafficData !== null" :title="$t('station.trafficInfo')" type="line" title-font-size="28rpx" style="background-color: transparent;" />
				<view v-if="trafficData === null" class="sk-list" style="margin-top:20rpx;">
					<view class="sk-row">
						<skeleton v-for="c in 4" :key="c" flex w="0" h="56rpx" radius="10rpx" mr="12rpx" />
					</view>
					<view v-for="i in 3" :key="i" class="sk-traffic">
						<skeleton w="34%" h="32rpx" />
						<skeleton w="60%" h="22rpx" mt="16rpx" />
						<view class="sk-row" style="margin-top: 20rpx;">
							<skeleton w="90rpx" h="36rpx" radius="30rpx" mr="12rpx" />
							<skeleton w="90rpx" h="36rpx" radius="30rpx" mr="12rpx" />
							<skeleton w="90rpx" h="36rpx" radius="30rpx" mr="0" />
						</view>
					</view>
				</view>
				<view v-else-if="trafficData && trafficData.tabList && trafficData.nodeList && trafficData.nodeList.length > 0" class="traffic-container">
					<view class="traffic-tabs">
						<view v-for="(tab, index) in trafficData.tabList" :key="index" class="traffic-tab"
							:class="{ active: selectedTrafficTab === index }" @click="selectTrafficTab(index)">
							{{ tab.tabName }}
						</view>
					</view>
					<view class="traffic-content">
						<template v-for="(node, index) in trafficData.nodeList" :key="index">
							<view v-if="!trafficData.tabList[selectedTrafficTab] || node.nodeType === trafficData.tabList[selectedTrafficTab].tabType"
								class="traffic-item ux-bg-white ux-border-radius ux-mt-small">
								<view class="ux-padding">
									<view class="ux-flex ux-space-between ux-align-items-center">
										<view>
											<text class="ux-h5">{{ node.nodeName }}</text>
											<text class="ux-text-small ux-opacity-7 ux-ml-small">{{ node.typeName }}</text>
											<br>
											<text class="ux-text-small ux-opacity-6">{{ node.des }}</text>
										</view>
									</view>
									<view v-if="node.nodeList && node.nodeList.length > 0" class="ux-mt-small">
										<view class="ux-flex ux-wrap">
											<view v-for="(subNode, subIndex) in node.nodeList" :key="subIndex" class="sub-node-item"
												:style="subNode.color ? 'background-color: ' + subNode.color + ';' : ''">
												{{ subNode.nodeName }}
											</view>
										</view>
									</view>
								</view>
							</view>
						</template>
					</view>
				</view>
				<view v-else-if="trafficData === false" class="ux-padding ux-text-center">
					<text>{{ $t('station.noStationTraffic') }}</text>
				</view>
				<view v-else class="ux-padding ux-text-center">
					<text>{{ $t('station.noTraffic') }}</text>
				</view>
			</view>
			</scroll-view>
			<scroll-view :show-scrollbar="false" v-show="isWide || activeTabName !== '交通'" class="station-main" :scroll-y="isWide" :style="isWide ? { height: paneHeight + 'px' } : {}"
				:lower-threshold="100" @scrolltolower="onMainScroll">
				<view v-if="!headerSkeleton && isWide" class="ux-flex ux-justify-content-center station-main-tabs">
					<uv-tabs :list="displayWideTabs" :current="wideTabIndex" lineWidth="60" lineColor="#114598"
						:activeStyle="{ color: '#303133', fontWeight: 'bold', transform: 'scale(1.05)' }"
						:inactiveStyle="{ color: '#606266', transform: 'scale(1)' }"
						itemStyle="height: 34px;padding-left:30px;padding-right:30px;" class="ux-mt-small"
						@click="wideTabChange"></uv-tabs>
				</view>
			<view class="ux-pt" v-if="selectIndex==0">
				<!-- 车次列表骨架屏 -->
				<view v-if="listSkeleton" class="station-results-grid">
					<view v-for="i in 5" :key="i" class="sk-train">
						<skeleton w="12rpx" h="104rpx" radius="10rpx 0 0 10rpx" mr="20rpx" />
						<view style="flex:1;">
							<skeleton w="45%" h="36rpx" />
							<skeleton w="65%" h="22rpx" mt="16rpx" />
						</view>
						<view class="sk-row">
							<skeleton w="64rpx" h="26rpx" mr="16rpx" mt="4rpx" />
							<skeleton w="64rpx" h="26rpx" mr="16rpx" mt="4rpx" />
							<skeleton w="44rpx" h="26rpx" mr="0" mt="4rpx" />
						</view>
					</view>
				</view>
				<view v-if="!listSkeleton && ticketTimes.length" class="ux-text-center ux-padding-small ux-mb-small ux-h6 station-reference-banner">
					<text v-for="item in ticketTimes" :key="item.label" class="ux-bold station-ticket-time">{{ $t(item.label, { minutes: item.minutes }) }}</text>
				</view>
				<view v-if="trains.length!=0 && !listSkeleton">
					<view class="ux-flex station-mobile-controls">
						<button class="ux-flex1 ux-mr-small ux-bg-primary ux-color-white" size="mini"
							@click="openSortMenu()">
							<view class="ux-flex ux-align-items-center ux-justify-content-center">
								<text class="icon">&#xe164;</text>&nbsp;{{ $t('station.sort') }}
							</view>
						</button>
						<button class="ux-flex1 ux-ml-small ux-bg-primary ux-color-white" size="mini"
							@click="openFilterMenu()">
							<view class="ux-flex ux-align-items-center ux-justify-content-center">
								<text class="icon">&#xe06d;</text>&nbsp;{{ $t('station.filter') }}
							</view>
						</button>
					</view>
					<view class="ux-mt-small">
						<text class="ux-text-small ux-opacity-5">{{ $t('station.trainCount', { count: showTrains.length }) }}</text>
						<br>
					</view>
					<view class="station-results-grid">
					<navigator v-for="(item,index) in showTrains" :key="index"
											:url="'/pages/train/trainResult?keyword='+(item.number || item.code)+'&date='+getToday()">
						<view class="ux-bg-white ux-border-radius ux-mt-small ux-flex">
							<view style="border-bottom-left-radius: 10rpx; border-top-left-radius:10rpx;"
								:style="'background-color:'+colorMap[item.number.charAt(0)]">
								&nbsp;&nbsp;
							</view>
							<view class="station-train-body ux-flex ux-align-items-center ux-space-between ux-pr ux-pt ux-pb ux-pl-small"
								style="width:100%;">
								<view style="width:calc(100% - 60rpx);">
									<view class="station-train-info ux-flex ux-space-between">
										<view>
											<text class="consolas" style="font-size:40rpx;">
												{{item.numberKind}}{{item.numberFull.join("/").replace(new RegExp(item.numberKind, 'g'), "")}}
											</text>
											<br>
											<text class="ux-text-small">{{getStationName(item, "from")}} ⋙ {{getStationName(item, "to")}}</text>
										</view>
										<view class="ux-flex" style="padding-top:8rpx;">
											<view class="ux-text-center ux-mr-small" style="min-width:80rpx">
												<text class="ux-text">{{getArriveTime(item) || '--:--'}}</text>
												<br>
												<text class="ux-text-small ux-opacity-5">{{ $t('station.arrival') }}</text>
											</view>
											<view class="ux-text-center ux-mr-small" style="min-width:80rpx">
												<text class="ux-text">{{getDepartTime(item) || '--:--'}}</text>
												<br>
												<text class="ux-text-small ux-opacity-5">{{ $t('station.departure') }}</text>
											</view>
											<view class="ux-text-center">
												<text class="ux-text">{{ formatDwell(getStopTime(item)) }}</text>
												<br>
												<text class="ux-text-small ux-opacity-5">{{ $t('station.dwell') }}</text>
											</view>
										</view>
									</view>
								</view>
								<text class="ux-text"><text class="icon">&#xe5c8;</text></text>
							</view>
						</view>
					</navigator>
					</view>
				</view>
				<view v-if="trains.length==0 && !listSkeleton">
					<view class="ux-padding ux-text-center">{{ $t('station.noPassengerService') }}</view>
				</view>
				<br>
				<view class="ux-flex ux-row ux-justify-content-center">
					<text class="ux-text-small ux-opacity-4">{{ $t('station.dataSource') }}</text>
				</view>
			</view>
            <view class="ux-text-center ux-padding-small ux-mb ux-h6 station-reference-banner"  v-if="topTabList[selectIndex] && topTabList[selectIndex].name === '大屏'"
				style="margin-top: 20rpx">
				<text class="ux-bold">{{ $t('station.boardDisclaimer') }}</text>
			</view>
			
			<!-- 大屏类型选择按钮 -->
			<view v-if="topTabList[selectIndex] && topTabList[selectIndex].name === '大屏'" class="ux-flex ux-space-between ux-mt-small">
				<button 
					class="ux-flex1 ux-mr-small" 
					size="mini"
					:type="bigScreenKind === 'departure' ? 'primary' : 'default'"
					@click="switchBigScreenKind('departure')">
					{{ $t('station.departure') }}
				</button>
				<button 
					class="ux-flex1 ux-mr-small ux-ml-small" 
					size="mini"
					:type="bigScreenKind === 'arrival' ? 'primary' : 'default'"
					@click="switchBigScreenKind('arrival')">
					{{ $t('station.arrival') }}
				</button>
				<!-- #ifndef APP-HARMONY -->
				<button class="ux-flex1 ux-ml-small" size="mini" type="default"
					hover-class="bs-rotate-btn-hover" @click="openBigScreen">
					<view class="ux-flex ux-align-items-center ux-justify-content-center">
						<text class="icon">&#xe1c1;</text>&nbsp;{{ $t('station.landscape') }}
					</view>
				</button>
				<!-- #endif -->
			</view>
			
			<view class="ux-pt dark-table-wrapper" v-if="topTabList[selectIndex] && topTabList[selectIndex].name === '大屏'" style="margin-top: 20rpx;">
				<!-- 大屏骨架屏 -->
				<view v-if="bigScreenSkeleton || bigScreenLoading" class="sk-list">
					<view class="sk-row" style="margin-bottom: 16rpx;">
						<skeleton v-for="c in 7" :key="c" flex w="0" h="26rpx" radius="6rpx" mr="10rpx" mt="6rpx" tone="on-dark" />
					</view>
					<view v-for="i in 10" :key="i" class="sk-dark-row">
						<skeleton v-for="c in 7" :key="c" flex w="0" h="24rpx" radius="6rpx" mr="10rpx" tone="on-dark" />
					</view>
				</view>
				<uni-table v-else :loading="bigScreenLoading" :emptyText="$t('station.noData')" class="dark-table">
					<uni-tr>
						<uni-th align="center">{{ $t('station.trainNumber') }}</uni-th>
						<uni-th align="center">{{ $t('station.status') }}</uni-th>
						<uni-th align="center">{{ $t('station.origin') }}</uni-th>
						<uni-th align="center">{{ $t('station.destination') }}</uni-th>
						<uni-th align="center">{{ $t('station.time') }}</uni-th>
						<uni-th align="center">{{ $t('station.platform') }}</uni-th>
						<uni-th align="center">{{ bigScreenKind === 'arrival' ? $t('station.exit') : $t('station.gate') }}</uni-th>
					</uni-tr>
					<uni-tr v-for="(item, index) in displayedBigScreenData" :key="item.key"> 
						<uni-td align="center"><view class="bs-table-cell"><overflow-marquee :text="item.trainNum" /></view></uni-td>
						<uni-td align="center">
							<view class="bs-table-cell" :style="{color: getStatusColor(item.bigScreenStatusCode)}"><overflow-marquee :text="formatBigScreenStatus(item.bigScreenStatus, item.bigScreenStatusCode, item.timeDelay)" /></view>
						</uni-td>
						<uni-td align="center"><view class="bs-table-cell"><overflow-marquee :text="item.trainStartStation" /></view></uni-td>
						<uni-td align="center"><view class="bs-table-cell"><overflow-marquee :text="item.trainEndStation" /></view></uni-td>
						<uni-td align="center">{{ formatDepartureTime(item.time) }}</uni-td>
						<uni-td align="center">{{ item.platform || '-' }}</uni-td>
						<uni-td align="center">
							<view class="bs-table-cell"><overflow-marquee :text="bigScreenKind === 'arrival' ? (item.exitPort || '-') : (item.ticketPort || '-')" /></view>
							<view v-if="item.waitingRoom" class="bs-table-cell" style="opacity: 0.6; font-size: 22rpx;"><overflow-marquee :text="item.waitingRoom" /></view>
						</uni-td>
					</uni-tr>
				</uni-table>
				
				<view v-if="bigScreenData.length > 0 && currentDisplayIndex < bigScreenData.length && !bigScreenLoading" class="ux-padding-small ux-text-center">
					<text style="color: white; opacity: 0.8;">{{ $t('station.boardLoadMore', { current: currentDisplayIndex, total: bigScreenData.length }) }}</text>
				</view>
				
				<view v-if="bigScreenData.length > 0 && currentDisplayIndex >= bigScreenData.length && !bigScreenLoading" class="ux-padding-small ux-text-center">
					<text style="color: white; opacity: 0.8;">{{ $t('station.boardLoadedAll', { count: bigScreenData.length }) }}</text>
				</view>
				
				<view v-if="bigScreenData.length==0 && !bigScreenLoading" class="ux-padding ux-text-center">
					<text style="color: white; opacity: 0.6;">{{ $t('station.noBoardData') }}</text>
				</view>

			</view>
			<!-- <view class="ux-padding ux-text-center" v-if="topTabList[selectIndex] && topTabList[selectIndex].name === '路线'">
				<text>暂未开放，敬请期待</text>
			</view> -->
			
		</scroll-view>
	</view>
	<uni-popup ref="menu_sort" border-radius="10rpx 10rpx 0 0">
		<view class="popup-content">
			<view class="ux-bg-white ux-padding ux-border-radius" style="width:70vw;">
				<text class="ux-h4">{{ $t('station.trainSort') }}</text>
				<br>
				<radio-group class="ux-mt-small" @change="radioSortChange">
					<radio color="#114598" value="departure" class="ux-mr ux-mt-small"
						:checked="sortState=='departure'">
						<text class="ux-text-small">{{ $t('station.sortDeparture') }}</text>
					</radio>
					<br>
					<radio color="#114598" value="arrival" class="ux-mr ux-mt-small"
						:checked="sortState=='arrival'">
						<text class="ux-text-small">{{ $t('station.sortArrival') }}</text>
					</radio>
					<br>
					<radio color="#114598" value="stop" class="ux-mr ux-mt-small" :checked="sortState=='stop'">
						<text class="ux-text-small">{{ $t('station.sortDwell') }}</text>
					</radio>
				</radio-group>
			</view>
		</view>
	</uni-popup>
	<uni-popup ref="menu_filter" border-radius="10rpx 10rpx 0 0">
		<view class="popup-content">
			<view class="ux-bg-white ux-padding ux-border-radius" style="width:70vw;">
				<text class="ux-h4">{{ $t('station.kindFilter') }}</text>
				<br>
				<checkbox-group class="ux-mt-small" @change="radioFilterChange">
					<view class="ux-flex ux-space-between">
						<checkbox color="#114598" value="G" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('G')">
							<text class="ux-text-small">{{ $t('station.kindHighSpeed') }}</text>
						</checkbox>
						<checkbox color="#114598" value="D" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('D')">
							<text class="ux-text-small">{{ $t('station.kindEmu') }}</text>
						</checkbox>
						<checkbox color="#114598" value="C" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('C')">
							<text class="ux-text-small">{{ $t('station.kindIntercity') }}</text>
						</checkbox>
					</view>
					<view class="ux-flex ux-space-between">
						<checkbox color="#114598" value="Z" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('Z')">
							<text class="ux-text-small">{{ $t('station.kindDirect') }}</text>
						</checkbox>
						<checkbox color="#114598" value="T" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('T')">
							<text class="ux-text-small">{{ $t('station.kindExpress') }}</text>
						</checkbox>
						<checkbox color="#114598" value="K" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('K')">
							<text class="ux-text-small">{{ $t('station.kindFast') }}</text>
						</checkbox>
					</view>
					<view class="ux-flex ux-space-between">
						<checkbox color="#114598" value="12345678VN" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('12345678VN')">
							<text class="ux-text-small">{{ $t('station.kindOrdinary') }}</text>
						</checkbox>
						<checkbox color="#114598" value="S" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('S')">
							<text class="ux-text-small">{{ $t('station.kindRegional') }}</text>
						</checkbox>
						<checkbox color="#114598" value="LY" class="ux-mr ux-mt-small"
							:checked="filterTypeState.includes('LY')">
							<text class="ux-text-small">{{ $t('station.kindOther') }}</text>
						</checkbox>
					</view>
				</checkbox-group>
				<uv-divider></uv-divider>
				<text class="ux-h4">{{ $t('station.serviceFilter') }}</text>
				<br>
				<checkbox-group class="ux-mt-small" @change="radioSourceChange">
					<view class="ux-flex ux-space-between">
						<checkbox color="#114598" value="P" class="ux-mr ux-mt-small"
							:checked="filterSourceState.includes('P')">
							<text class="ux-text-small">{{ $t('station.throughService') }}</text>
						</checkbox>
						<checkbox color="#114598" value="D" class="ux-mr ux-mt-small"
							:checked="filterSourceState.includes('D')">
							<text class="ux-text-small">{{ $t('station.startsHere') }}</text>
						</checkbox>
						<checkbox color="#114598" value="A" class="ux-mr ux-mt-small"
							:checked="filterSourceState.includes('A')">
							<text class="ux-text-small">{{ $t('station.endsHere') }}</text>
						</checkbox>
					</view>
				</checkbox-group>
			</view>
		</view>
	</uni-popup>
    </view>
</template>

<script>
	import {
		doQuery
	} from "@/scripts/sqlite.js";
	import {
		toRaw
	} from "@vue/reactivity";
	import {
		KEYS_STRUCT_STATIONS,
		KEYS_STRUCT_TRAINS,
		TRAIN_KIND_COLOR_MAP
	} from '@/scripts/config.js';
	import {uniGet, uniPost} from "../../scripts/req"; // 引入 uniPost 用于查询停台
	import {
		fetchStationBigScreen,
		getBigScreenStatusColor
	} from "@/scripts/bigscreen.js";

	export default {
		data() {
			return {
				keyword: "",
				queryDate: '',
				data: {},
				headerSkeleton: true,
				listSkeleton: true,
				bigScreenSkeleton: false,
				badgeFlag: {
					"客": "#114598",
					"货": "#eeba67",
					"高": "#c0392b",
					"行": "#459811",
					"运": "#85929e",
					"商": "#B8860B",   // 商务座：黑金底白字
					"便": "#0f766e"
				},
				badgeLabels: { 客: 'station.tagPassenger', 货: 'station.tagFreight', 高: 'station.tagHighSpeed', 行: 'station.tagLuggage', 运: 'station.tagOperations', 商: 'station.tagBusiness', 便: 'station.tagConvenience' },
				stationLevelLabels: { 特等: 'station.levelSpecial', 一等: 'station.levelFirst', 二等: 'station.levelSecond', 三等: 'station.levelThird', 四等: 'station.levelFourth', 五等: 'station.levelFifth' },
				// 默认只包含“车次”和“路线”，如果为客运站则在 fillInData 中添加“大屏”和“交通”
				topTabList: [{
					name: '车次', labelKey: 'station.trainNumber',
				}, {
					name: '路线', labelKey: 'station.routes'
				}],
				selectIndex: 0,
				isWide: false,
				paneHeight: 0,
				trains: [],
				showTrains: [],
				colorMap: TRAIN_KIND_COLOR_MAP,
				filterTypeState: ["G", "D", "C", "Z", "T", "K", "12345678VN", "S", "LY"],
				filterSourceState: ["P", "D", "A"],
				sortState: "departure",
				// --- 新增大屏数据和加载状态 ---
				bigScreenData: [],           // V2 API 返回的全部数据
				bigScreenLoading: false,
				bigScreenKind: 'departure',  // 大屏类型：departure（出发）或 arrival（到达）
				
				// --- 滚动加载控制 ---
				displayedBigScreenData: [], // 实际渲染到大屏表格的数据
				currentDisplayIndex: 0,     // 当前已加载到 displayedBigScreenData 的索引
				pageSize: 30,               // 每次加载的条数（改为30）
				
				// --- 停台信息缓存与查询状态（保留） ---
				platformWicketMap: new Map(), 
				platformWicketLoadingSet: new Set(),
				
				// --- 自动刷新机制 ---
				refreshTimer: null,          // 自动刷新定时器
				refreshInterval: 180000,     // 3分钟（毫秒）
				
				ticketTimes: [],
				trafficData: null, // 交通数据
				selectedTrafficTab: 0, // 当前选中的交通选项卡
				trafficDataLoaded: false, // 标记交通数据是否已加载
			}
		},
		computed: {
			displayTopTabs() {
				return this.topTabList.map(tab => ({ ...tab, name: this.$t(tab.labelKey) }));
			},
			displayWideTabs() {
				return this.wideTabList.map(tab => ({ ...tab, name: this.$t(tab.labelKey) }));
			},
			activeTabName() {
				return this.topTabList[this.selectIndex]?.name || '';
			},
			wideTabList() {
				return this.topTabList.filter(tab => tab.name === '车次' || tab.name === '大屏');
			},
			wideTabIndex() {
				return Math.max(0, this.wideTabList.findIndex(tab => tab.name === this.activeTabName));
			}
		},
		onLoad(options) {
			this.keyword = options.keyword;
			this.queryDate = options.date || '';
			this.updateLayout(uni.getSystemInfoSync().windowWidth);
			const mode = uni.getStorageSync("mode");
			const c = uni.getStorageSync("search");
			uni.setStorage({
				key: 'search',
				data: c + 1
			});

			this.fillInData(mode);
		},
		onResize(event) {
			this.updateLayout(event.size.windowWidth);
		},
		/**
		 * 监听页面滚动到底部，实现大屏数据加载
		 */
		onReachBottom() {
			// 确保当前选中的是"大屏"Tab
			const isBigScreenTab = this.topTabList[this.selectIndex] && this.topTabList[this.selectIndex].name === '大屏';
			if (isBigScreenTab) {
				this.loadMoreBigScreenData();
			}
		},
		/**
		 * 页面隐藏时停止自动刷新
		 */
		onHide() {
			this.stopAutoRefresh();
		},
		/**
		 * 页面卸载时停止自动刷新
		 */
		onUnload() {
			this.stopAutoRefresh();
		},
		methods: {
			updateLayout(width) {
				const info = uni.getSystemInfoSync();
				this.paneHeight = Math.max(0, info.windowHeight - (info.statusBarHeight || 0) - uni.upx2px(90) - 24 - uni.upx2px(60));
				this.isWide = width >= 840;
				if (this.isWide) {
					if (this.activeTabName !== '车次' && this.activeTabName !== '大屏') {
						this.tabChange({ index: 0 });
					}
					if (!this.headerSkeleton) this.ensureTrafficData();
				}
			},
			wideTabChange(event) {
				const tab = this.wideTabList[event.index];
				const index = this.topTabList.findIndex(item => item.name === tab?.name);
				if (index >= 0) this.tabChange({ index });
			},
			onMainScroll() {
				if (this.isWide && this.activeTabName === '大屏') this.loadMoreBigScreenData();
			},
			async loadTicketTimes(telecode) {
				if (!telecode) return;
				try {
					const { data: result } = await uniGet(`https://next.railgo.zenglingkun.cn/api/v2/ticketTime?telecode=${encodeURIComponent(telecode)}`);
					if (!result?.success || !result.data) return;
					const { ticketStart, ticketStop } = result.data;
					this.ticketTimes = [
						{ label: 'station.ticketStart', minutes: ticketStart },
						{ label: 'station.ticketStop', minutes: ticketStop }
					].filter(item => Number.isFinite(item.minutes));
				} catch (error) {
					console.warn('检票时间加载失败', error);
				}
			},
			ensureTrafficData() {
				if (this.headerSkeleton || this.trafficDataLoaded) return;
				const isPassengerStation = Array.isArray(this.data.type) && this.data.type.includes('客');
				if (!isPassengerStation || !this.trains[0]?.number || uni.getStorageSync('ol') === true ||
					!this.data.name || !this.data.telecode) {
					this.trafficData = false;
					return;
				}
				// 在请求前加锁，避免切换标签与窗口调整并发请求。
				this.trafficDataLoaded = true;
				this.getTrafficData();
			},
			back: function() {
				uni.navigateBack();
			},
			fillInData: async function(mode) {
				let success = false;
				if (mode == "network") {
					try {
						const stationBase = uni.getStorageSync('service_source_station') || 'https://data.railgo.zenglingkun.cn';
						const resp = await uniGet(stationBase + `/api/station/query?telecode=${this.keyword}`);
						const result = resp.data;
						if (result.error) {
							uni.showToast({
								title: this.$t('station.stationNotFound')
							});
							const c = uni.getStorageSync("search");
							uni.setStorage({
								key: 'search',
								data: c - 1
							});
							uni.redirectTo({
								url: '/pages/404/404'
							});
							return;
						}
						this.data = result.data || {};
						// 请求顺序：基础数据 → 服务支持 → 车次列表 → 大屏
						await this.getStationEquipment();
						this.trains = await this.getStationTrainList();
						success = true;
					} catch (error) {
						uni.showToast({
							title: this.$t('station.loadFailed')
						});
						console.error("车站数据加载失败", error);
						// #ifdef APP-PLUS
						plus.nativeUI.alert(this.$t('station.debugError', { error: String(error) }));
						// #endif
					}
				} else { // 本地模式
					try {
						const stationData = (await doQuery("SELECT * FROM stations WHERE telecode='" + this.keyword + "'", KEYS_STRUCT_STATIONS))[0];
						this.data = toRaw(stationData);
						
						if (this.data.trainList && this.data.trainList.length > 0) {
							// 获取所有列车数据
							const rawTrains = await doQuery(
								"SELECT code, number, numberFull, numberKind, timetable FROM trains WHERE number IN ('" +
								this.data.trainList.join("','") + "')", ["code", "number", "numberFull", "numberKind",
									"timetable"
								]);
							
							// 遍历并处理每个列车对象，添加 arrive, depart, stopTime
							this.trains = rawTrains.map(item => {
								const stop = item.timetable.find(tt => tt.stationTelecode === this.keyword);
								if (stop) {
									return {
										...item,
										arrive: stop.arrive,
										depart: stop.depart,
										stopTime: stop.stopTime,
										fromStation: item.timetable[0],
										toStation: item.timetable[item.timetable.length - 1],
										indexStopThere: item.timetable.findIndex(tt => tt.stationTelecode === this.keyword)
									};
								}
								return item; // 如果没有找到匹配的站点，返回原始对象
							});

						} else {
							this.trains = [];
						}
						success = !!this.data.name; // 检查是否成功获取到车站数据
					} catch (error) {
						console.error("本地数据加载失败", error);
					}
				}
				// 头卡与车次数据已到位，先收起对应骨架屏，避免大屏接口耗时导致下方长时间空白
				this.headerSkeleton = false;
				this.listSkeleton = false;
				this.applySortingAndFiltering();
				if (this.isWide) this.ensureTrafficData();
				if (success) {
					this.loadTicketTimes(this.data.telecode || this.keyword);
					// 1. 检查是否为客运站
					const isPassengerStation = Array.isArray(this.data.type) && this.data.type.includes("客");
                    // IMPORTANT: Reset topTabList to default before potentially adding '大屏' and '交通'
                    // this.topTabList = [{ name: '车次' }, { name: '路线' }];
                    this.topTabList = [{ name: '车次', labelKey: 'station.trainNumber' }];
					if (isPassengerStation) {
						// 2. 如果是客运站，添加"大屏"tab到索引1（"车次"和"路线"之间）
						this.topTabList.splice(1, 0, { name: '大屏', labelKey: 'station.board' });
						// 3. 获取任意一个列车作为参数用于交通数据API
						const trainForTraffic = this.trains.length > 0 ? this.trains[0].number : '';
						// 仅在非仅离线模式下添加交通tab（因为交通数据需要网络请求12306 API）
						// 当ol不为true时（即非仅离线模式）显示交通选项卡
						if (trainForTraffic && uni.getStorageSync("ol") !== true) {
							// 添加"交通"tab到索引2（"大屏"之后）
							this.topTabList.splice(2, 0, { name: '交通', labelKey: 'station.traffic' });
						}
						// 4. 异步获取大屏数据（用骨架屏占位，不再弹 loading 遮罩）
						this.bigScreenSkeleton = true;
						await this.getBigScreenData();
						
						// NEW: 初始化大屏数据的展示
						this.currentDisplayIndex = 0;
						this.displayedBigScreenData = [];
						this.loadMoreBigScreenData(); // 初始加载第一页数据
						this.bigScreenSkeleton = false;

					}
					
					this.applySortingAndFiltering(); // 初始加载时应用一次排序和筛选
				}

				
			},
			/**
			 * 车站服务设施（商务座 / 行李便民）→ 追加「商」「便」标识
			 */
			getStationEquipment: async function() {
				if (!this.keyword) return;
				try {
					const v2Base = uni.getStorageSync('service_source_train_v2') || 'https://rg-api.zenglingkun.cn';
					const resp = await uniGet(v2Base + `/api/v2/getStationEquipment?stationTelecode=${encodeURIComponent(this.keyword)}`);
					const result = resp.data;
					if (!result || result.success !== true || !result.data) return;
					if (!Array.isArray(this.data.type)) this.data.type = [];
					if (result.data.business === true && !this.data.type.includes('商')) this.data.type.push('商');
					if (result.data.luggage === true && !this.data.type.includes('便')) this.data.type.push('便');
				} catch (error) {
					console.error("车站服务信息加载失败", error);
				}
			},
			/**
			 * 车次列表（V2）：字段归一化成列表渲染/排序筛选所需的结构
			 */
			getStationTrainList: async function() {
				if (!this.keyword) return [];
				try {
					const v2Base = uni.getStorageSync('service_source_train_v2') || 'https://rg-api.zenglingkun.cn';
					const dateParam = this.queryDate ? `&date=${encodeURIComponent(this.queryDate)}` : '';
					const resp = await uniGet(v2Base + `/api/v2/getStationTrain?stationTelecode=${encodeURIComponent(this.keyword)}${dateParam}`);
					const result = resp.data;
					if (!result || result.success !== true || !Array.isArray(result.data)) return [];
					return result.data.map(item => {
						const number = item.trainNum || '';
						const isFrom = item.trainStartStationTelecode === this.keyword;
						const isTo = item.trainEndStationTelecode === this.keyword;
						return {
							number: number,
							code: item.trainCode || '',
							// 模板按 kind 前缀 + numberFull 去掉 kind 复原车次，这里直接原样显示 trainNum
							numberKind: '',
							numberFull: [number],
							arrive: item.arrive || '',
							depart: item.depart || '',
							// 始发/终到不办理中转停留，停留时间显示 -
							stopTime: (isFrom || isTo) ? '' : this.calcStopTime(item.arrive, item.depart),
							fromStation: {
								station: item.trainStartStation || '',
								stationTelecode: item.trainStartStationTelecode || ''
							},
							toStation: {
								station: item.trainEndStation || '',
								stationTelecode: item.trainEndStationTelecode || ''
							}
						};
					});
				} catch (error) {
					console.error("车站车次列表加载失败", error);
					return [];
				}
			},
			/**
			 * 由到达/出发时刻算停留分钟数（跨零点按 +24h 计）
			 */
			calcStopTime: function(arrive, depart) {
				const toMin = t => {
					if (!t || String(t).indexOf(':') < 0) return -1;
					const p = String(t).split(':');
					const h = parseInt(p[0], 10);
					const m = parseInt(p[1], 10);
					if (isNaN(h) || isNaN(m)) return -1;
					return h * 60 + m;
				};
				const a = toMin(arrive);
				const d = toMin(depart);
				if (a < 0 || d < 0) return '';
				return String((d - a + 1440) % 1440);
			},
			tabChange: function(e) {
				this.selectIndex = e.index;
				// NEW: 切换到大屏时，如果尚未加载或数据为空，则触发加载
				if (this.topTabList[e.index].name === '大屏') {
					if (this.displayedBigScreenData.length === 0 && this.bigScreenData.length > 0) {
						this.currentDisplayIndex = 0;
						this.loadMoreBigScreenData();
					}
				}
				if (this.activeTabName === '交通') this.ensureTrafficData();
			},
			// --- 获取大屏数据的方法（V2 API） ---
			getBigScreenData: async function() {
				
				if (!this.data.telecode) {
					return; // 车站电报码不存在则不查询
				}
				
				this.bigScreenLoading = true;
				
				// 清空当前显示的数据
				this.displayedBigScreenData = [];
				this.currentDisplayIndex = 0;
				this.bigScreenData = []; // 先清空全部数据
				
				try {
					// 到达大屏和出发大屏都显示全部数据（排序/着色逻辑见 scripts/bigscreen.js）
					this.bigScreenData = await fetchStationBigScreen(this.keyword, this.bigScreenKind);
					// 启动自动刷新定时器
					this.startAutoRefresh();
					// 先设置为 false，才能调用 loadMoreBigScreenData
					this.bigScreenLoading = false;
					// 初始加载第一页数据
					this.loadMoreBigScreenData();
				} catch (error) {
					this.bigScreenData = [];
					this.bigScreenLoading = false;
				}
			},
			
			/**
			 * 滚动加载更多大屏数据（分段加载）
			 */
			loadMoreBigScreenData: function() {
				if (this.bigScreenLoading || this.currentDisplayIndex >= this.bigScreenData.length) {
					// 正在加载或已加载全部
					return;
				}

				// 计算本次要加载的数据范围
				const startIndex = this.currentDisplayIndex;
				const nextIndex = Math.min(startIndex + this.pageSize, this.bigScreenData.length);
				const dataToLoad = this.bigScreenData.slice(startIndex, nextIndex);
				
				if (dataToLoad.length === 0) return; // 没有新数据可加载

				dataToLoad.forEach(item => {
					// V2 API 数据结构（ver=3）
					const displayItem = {
						trainNum: item.trainNum,             // 车次号
						trainStartStation: item.trainStartStation, // 始发站
						trainEndStation: item.trainEndStation,     // 终到站
						time: item.time,                     // 图定时间
						platform: item.platform || '',       // 站台
						waitingRoom: (item.ticketWaitingRoom || []).join('、'), // 候车室
						ticketPort: (item.ticketPort || []).join('、'),         // 检票口
						exitPort: (item.exitPort || []).join('、'),             // 出站口
						bigScreenStatus: item.bigScreenStatus,     // 状态文本
						bigScreenStatusCode: item.bigScreenStatusCode, // 状态代码
						timeDelay: item.timeDelay || 0,      // 延误/早点分钟
						key: `${item.trainNum}_${item.time}`,  // 唯一键
					};
					this.displayedBigScreenData.push(displayItem);
				});

				this.currentDisplayIndex = nextIndex;
			},
			
			// --- 自动刷新机制 ---
			/**
			 * 启动自动刷新定时器
			 */
			startAutoRefresh: function() {
				// 清除旧的定时器
				if (this.refreshTimer) {
					clearInterval(this.refreshTimer);
				}
				
				// 设置新的定时器
				this.refreshTimer = setInterval(() => {
					this.getBigScreenData();
				}, this.refreshInterval);
			},
			
			/**
			 * 停止自动刷新定时器
			 */
			stopAutoRefresh: function() {
				if (this.refreshTimer) {
					clearInterval(this.refreshTimer);
					this.refreshTimer = null;
				}
			},
			
			// --- 大屏类型切换 ---
			/**
			 * 切换大屏类型（出发/到达）
			 * @param {string} kind - departure 或 arrival
			 */
			switchBigScreenKind: async function(kind) {
				if (this.bigScreenKind === kind) return;
				
				this.bigScreenKind = kind;
				// 不要在这里清空数据，让 getBigScreenData 函数处理
				this.bigScreenSkeleton = true;
				await this.getBigScreenData();
				this.bigScreenSkeleton = false;
			},
			
			// --- 横屏大屏页 ---
			openBigScreen: function() {
				uni.navigateTo({
					url: '/pages/station/bigscreen?telecode=' + encodeURIComponent(this.keyword) +
						'&name=' + encodeURIComponent(this.data.name || '') +
						'&kind=' + this.bigScreenKind
				});
			},
			
			// -------------------------------
			
			// --- 时间格式化方法 ---
			formatDepartureTime(time) {
				if (!time) return '--:--';
				// V2 API 已经返回格式化的时间 HH:mm
				return time;
			},
			
			// --- 状态颜色逻辑（适配 V2 API） ---
			getStatusColor(statusCode) {
				return getBigScreenStatusColor(statusCode);
			},
			
			// --- 格式化大屏状态文本（结合延迟信息） ---
			formatBigScreenStatus(status, statusCode, timeDelay) {
				if (!status) return '-';
				const minutes = Number(timeDelay);
				if (minutes > 0 && statusCode === 'DELAY') return this.$t('station.boardDelayedMinutes', { minutes });
				if (minutes > 0 && statusCode === 'EARLY') return this.$t('station.boardEarlyMinutes', { minutes });
				const key = 'station.boardStatus.' + statusCode;
				return this.$te(key) ? this.$t(key) : status;
			},
			// -------------------------------
			// --- 获取交通数据的方法 ---
			getTrafficData: async function() {
				if (!this.data.name || !this.data.telecode) return; // 车站名或电报码不存在则不查询
				
				// 获取任意一个列车作为参数用于交通数据API
				const trainForTraffic = this.trains.length > 0 ? this.trains[0].number : '';
				if (!trainForTraffic) return; // 如果没有列车，则不显示交通选项卡
				
				try {
					const params = {
						stationCode: this.data.telecode,
						trainCode: trainForTraffic,
						reqType: 'json'
					};
					
					// 请求12306的交通信息API
					const response = await uniGet('https://mobile.12306.cn/wxxcx/openplatform-inner/miniprogram/wifiapps/appFrontEnd/v2/lounge/open-smooth-common/navigation/listInfo', { params });
	
					if (response && response.data && response.data.content && response.data.content.data) {
						// 检查返回的数据是否具有正确的结构
						const apiData = response.data.content.data;
						if(apiData.tabList && apiData.nodeList && apiData.nodeList.length > 0) {
							this.trafficData = apiData;
						} else {
							console.error("API返回的content.data结构不正确或无数据");
							this.trafficData = false;
						}
					} else {
						console.error("API响应结构与预期不符");
						this.trafficData = false;
					}
					this.trafficDataLoaded = true;
				} catch (error) {
					console.error("交通数据加载失败", error);
					this.trafficData = false;
					uni.showToast({
						title: this.$t('station.trafficLoadFailed'),
						icon: 'none'
					});
				}
			},
			
			// --- 选择交通选项卡的方法 ---
			selectTrafficTab: function(index) {
				this.selectedTrafficTab = index;
			},
			
			openSortMenu: function() {
				this.$refs.menu_sort.open();
			},
			openFilterMenu: function() {
				this.$refs.menu_filter.open();
			},
			
			// 新增的集中处理排序和筛选的函数
			applySortingAndFiltering: function() {
				let filteredTrains = [...this.trains];

				// 1. 先进行筛选
				filteredTrains = filteredTrains.filter(i => {
					// 筛选车种
const firstChar = i.number.charAt(0);
let typeMatch = false;

					const isNumberOrVN =
						(firstChar >= '1' && firstChar <= '8') ||
						firstChar === 'V' ||
						firstChar === 'N';

					if (isNumberOrVN) {
						typeMatch = this.filterTypeState.includes("12345678VN");
					} else if (firstChar === 'L' || firstChar === 'Y') {
						typeMatch = this.filterTypeState.includes("LY");
					} else {
						typeMatch = this.filterTypeState.includes(firstChar);
					}
					
					// 筛选到发
					const fromCode = (i.fromStation && i.fromStation.stationTelecode) || (i.timetable && i.timetable[0] && i.timetable[0].stationTelecode) || '';
					const toCode = (i.toStation && i.toStation.stationTelecode) || (i.timetable && i.timetable[i.timetable.length - 1] && i.timetable[i.timetable.length - 1].stationTelecode) || '';
					
					const sourceMatch = (
						(fromCode !== this.keyword && toCode !== this.keyword && this.filterSourceState.includes("P")) ||
						(fromCode === this.keyword && this.filterSourceState.includes("D")) ||
						(toCode === this.keyword && this.filterSourceState.includes("A"))
					);
					
					return typeMatch && sourceMatch;
				});

				// 2. 然后进行排序
				switch (this.sortState) {
					case "stop":
						filteredTrains.sort((a, b) => {
							const stopStrA = this.getStopTime(a);
							const stopStrB = this.getStopTime(b);
							
							// 将 '-' 视为最大值 (Infinity)，确保无停车时长的排在最后
							const stopTimeA = stopStrA === '-' ? Infinity : parseInt(stopStrA) || 0;
							const stopTimeB = stopStrB === '-' ? Infinity : parseInt(stopStrB) || 0;
							
							return stopTimeA - stopTimeB;
						});
						break;
					case "departure":
						filteredTrains.sort((a, b) => {
							const departA = this.getDepartTime(a);
							const departB = this.getDepartTime(b);

							// 将 '--:--' 视为最大值 '99:99'，确保无出发时间的排在最后
							const timeA = departA === '--:--' ? '99:99' : departA;
							const timeB = departB === '--:--' ? '99:99' : departB;
							
							return timeA.localeCompare(timeB);
						});
						break;
					case "arrival":
						filteredTrains.sort((a, b) => {
							const arriveA = this.getArriveTime(a);
							const arriveB = this.getArriveTime(b);
							
							// 将 '--:--' 视为最大值 '99:99'，确保无到达时间的排在最后
							const timeA = arriveA === '--:--' ? '99:99' : arriveA;
							const timeB = arriveB === '--:--' ? '99:99' : arriveB;
							
							return timeA.localeCompare(timeB);
						});
						break;
				}

				// 3. 最后更新展示列表
				this.showTrains = filteredTrains;
			},
			
			// 修复了这三个方法，确保状态正确更新为数组，并调用 applySortingAndFiltering
			radioSortChange: function(e) {
			    this.sortState = e.detail.value;
			    this.applySortingAndFiltering();
			    this.$refs.menu_sort.close();
			},
			radioFilterChange: function(e) {
				this.filterTypeState = e.detail.value;
			    this.applySortingAndFiltering();
			},
			radioSourceChange: function(e) {
				this.filterSourceState = e.detail.value;
			    this.applySortingAndFiltering();
			},
			getToday: function() {
				const date = new Date();
				return `${date.getFullYear()}${('0' + (date.getMonth() + 1)).slice(-2)}${('0' + date.getDate()).slice(-2)}`;
			},
			getStationName(item, type) {
				if (type === "from") {
					return item.fromStation?.station || item.timetable?.[0]?.station || '';
				} else {
					return item.toStation?.station || item.timetable?.[item.timetable.length - 1]?.station || '';
				}
			},
			getArriveTime(item) {
			    if (item.arrive) {
			        return item.arrive;
			    }
			    if (item.timetable) {
			        const stop = item.timetable.find(tt => tt.stationTelecode === this.keyword);
			        return stop ? stop.arrive : '--:--';
			    }
			    return '--:--';
			},
			
			getDepartTime(item) {
			    if (item.depart) {
			        return item.depart;
			    }
			    if (item.timetable) {
			        const stop = item.timetable.find(tt => tt.stationTelecode === this.keyword);
			        return stop ? stop.depart : '--:--';
			    }
			    return '--:--';
			},
			
			formatDwell(value) {
				const match = String(value ?? '').trim().match(/^(d+)s*(?:MIN|分(?:钟)?)?$/i);
				return match ? this.$t('station.durationMinutes', { minutes: match[1] }) : value || '-';
			},
			
			getStopTime(item) {
			    if (item.stopTime) {
			        return item.stopTime;
			    }
			    if (item.timetable) {
			        const stop = item.timetable.find(tt => tt.stationTelecode === this.keyword);
			        return stop ? stop.stopTime : '-';
			    }
			    return '-';
			}
		}
	}
</script>

<style>
	.station-reference-banner {
		background-color: #e9eef5;
		border: 1px solid #114598;
		border-radius: 10rpx;
		color: #114598;
	}
	.station-ticket-time {
		display: inline-block;
		margin: 0 8rpx;
	}

	.station-workspace .uni-scroll-view { scrollbar-width: none; }
	.station-workspace .uni-scroll-view::-webkit-scrollbar { display: none; width: 0; height: 0; }
	.bs-table-cell { width: 92px; max-width: 100%; margin: 0 auto; }
	.station-results-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: 20rpx;
	}

	.station-results-grid > navigator,
	.station-results-grid > navigator > view,
	.station-results-grid > .sk-train,
	.station-results-grid .station-train-body,
	.station-train-info,
	.station-train-info > view {
		min-width: 0;
	}

	.station-train-body {
		box-sizing: border-box;
		flex: 1;
	}

	/* 手机仍按头卡、标签、当前内容的顺序参与页面滚动。 */
	.station-sidebar { display: block; }
	@media (min-width: 840px) {
		.station-workspace {
			display: grid;
			grid-template-columns: 280px minmax(0, 1fr);
			gap: 24px;
			align-items: stretch;
			box-sizing: border-box;
			/* 与 back-header 的占位高度一致，包含工作区上下 padding。 */
			height: calc(100vh - var(--status-bar-height, 0px) - 90rpx - 24px);
			height: calc(100dvh - var(--status-bar-height, 0px) - 90rpx - 24px);
			overflow: hidden;
		}
		.station-sidebar, .station-main {
			min-width: 0;
			min-height: 0;
			overflow: hidden;
			overscroll-behavior-y: contain;
		}
		.station-sidebar { display: block; }
		.station-main { padding-bottom: 0; }
		.station-main > .ux-pt { padding-top: 12px; }
		.station-main-tabs { padding-bottom: 12px; }
		.station-train-body { padding-top: 12px; padding-bottom: 12px; }
		.station-sidebar .traffic-tabs { flex-wrap: wrap; }
		.station-sidebar .traffic-tab { flex: 1 0 25%; box-sizing: border-box; }
		.station-main .dark-table-wrapper { margin-top: 12px !important; }
	}
	@media (min-width: 1200px) {
		.station-workspace { grid-template-columns: 300px minmax(0, 1fr); }
	}

	@media (max-width: 399px) {
		.station-train-info {
			flex-wrap: wrap;
			row-gap: 12rpx;
		}
	}

	.page {
		min-height: 100vh;
	}

	.status-bar {
		height: var(--status-bar-height);
	}
	
	.dark-table-wrapper {
		background-color: #2c3e50; 
		border-radius: 10rpx;
		padding: 10rpx;
	}

	.dark-table .uni-table-th,
	.dark-table .uni-table-td {
		color: white !important;
		background-color: #3b506b !important; 
		border-color: #3b506b !important; 
	}

	.dark-table .uni-table-th {
		background-color: #1f3041 !important;
	}

	.bs-rotate-btn-hover {
		background-color: #eef1f5;
	}

	.traffic-tabs {
		display: flex;
		background-color: #fff;
		border-radius: 10rpx;
		margin-top: 20rpx;
		overflow: hidden;
	}
	
	.traffic-tab {
		flex: 1;
		padding: 20rpx 10rpx;
		text-align: center;
		border-right: 1px solid #eee;
		font-size: 28rpx;
		color: #666;
	}
	
	.traffic-tab:last-child {
		border-right: none;
	}
	
	.traffic-tab.active {
		color: #114598;
		font-weight: bold;
		border-bottom: 4rpx solid #114598;
	}
	
	.traffic-content {
		margin-top: 20rpx;
	}
	
	.traffic-item {
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
	}
	
	.sub-node-item {
		display: inline-block;
		padding: 10rpx 20rpx;
		margin: 10rpx 10rpx 0 0;
		border-radius: 30rpx;
		font-size: 24rpx;
		color: #fff;
		background-color: #114598;
	}

	/* 骨架屏 */
	.sk-list {
		display: flex;
		flex-direction: column;
	}
	.sk-row {
		display: flex;
		flex-direction: row;
		align-items: center;
	}
	.sk-header {
		overflow: hidden;
		margin-bottom: 24rpx;
	}
	.sk-header-top {
		padding: 30rpx 24rpx 26rpx;
	}
	.sk-header-bar {
		width: 100%;
		height: 52rpx;
	}
	.sk-train {
		display: flex;
		flex-direction: row;
		align-items: center;
		background-color: #ffffff;
		border-radius: 10rpx;
		padding: 16rpx;
		margin-top: 20rpx;
	}
	.sk-dark-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		background-color: #3b506b;
		border-radius: 6rpx;
		padding: 18rpx 10rpx;
		margin-bottom: 8rpx;
	}
	.sk-traffic {
		background-color: #ffffff;
		border-radius: 10rpx;
		padding: 24rpx;
		margin-top: 20rpx;
	}
</style>