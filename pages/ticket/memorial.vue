<template>
	<view class="ux-bg-grey5 page-container" style="min-height: 100vh;">
		<back-header></back-header>

		<!-- 头部标题区 -->
		<view class="ux-padding page-header-area" style="padding-top: 10rpx;">
			<view class="header-badge">{{ $t('ticket.badge') }}</view>
			<text class="ux-h2 page-title">{{ $t('ticket.title') }}</text>
			<text class="page-subtitle">{{ $t('ticket.subtitle') }}</text>
			<text class="page-subtitle">{{ $t('ticket.previewHint') }}</text>
		</view>

		<!-- 预览区：未生成时为实时模拟票面，生成后展示接口返回的图片 -->
		<view class="ux-pl ux-pr preview-section">
			<!-- 实时模拟票面 -->
			<view v-if="!ticketUrl" class="ticket-mock">
				<view class="tm-watermark">总览区</view>
				<view class="tm-top">
					<view class="tm-station">
						<text class="tm-station-zh">{{ fromZh || '出发站' }}</text>
						<text class="tm-station-en consolas">{{ fromEn || 'DEPARTURE' }}</text>
					</view>
					<view class="tm-mid">
						<view class="tm-train consolas">{{ train || 'G—' }}</view>
						<view class="tm-arrow-wrap">
							<view class="tm-dot"></view>
							<view class="tm-line"></view>
							<text class="icon tm-arrow">&#xe5c8;</text>
						</view>
					</view>
					<view class="tm-station tm-station-right">
						<text class="tm-station-zh">{{ toZh || '到达站' }}</text>
						<text class="tm-station-en consolas">{{ toEn || 'ARRIVAL' }}</text>
					</view>
				</view>

				<view class="tm-grid">
					<view class="tm-cell">
						<text class="tm-label">{{ $t('ticket.date') }}</text>
						<text class="tm-value consolas">{{ date || '—' }}</text>
					</view>
					<view class="tm-cell">
						<text class="tm-label">{{ $t('ticket.departureTime') }}</text>
						<text class="tm-value consolas">{{ time || '—' }}</text>
					</view>
					<view class="tm-cell">
						<text class="tm-label">{{ $t('ticket.checkGate') }}</text>
						<text class="tm-value consolas">{{ checkGate || '—' }}</text>
					</view>
					<view class="tm-cell">
						<text class="tm-label">{{ $t('ticket.seatClass') }}</text>
						<text class="tm-value">{{ seatClass || '—' }}</text>
					</view>
					<view class="tm-cell">
						<text class="tm-label">{{ $t('ticket.coachAndSeat') }}</text>
						<text class="tm-value consolas">{{ coachSeatText }}</text>
					</view>
					<view class="tm-cell">
						<text class="tm-label">{{ $t('ticket.berth') }}</text>
						<text class="tm-value">{{ berthText }}</text>
					</view>
				</view>

				<view class="tm-cut">
					<view class="tm-notch tm-notch-left"></view>
					<view class="tm-notch tm-notch-right"></view>
				</view>

				<view class="tm-foot">
					<view class="tm-passenger">
						<text class="tm-name">{{ passenger || $t('ticket.passenger') }}</text>
						<text class="tm-id consolas">{{ documentId || $t('ticket.documentId') }}</text>
					</view>
					<view class="tm-amount">
						<text class="tm-amount-num consolas">{{ amountText }}</text>
						<text class="tm-no consolas">{{ ticketNo || '—' }}</text>
					</view>
				</view>

				<view class="tm-strip">
					<text class="consolas">RailGo · MEMORIAL TICKET · FOR SOUVENIR ONLY</text>
				</view>
			</view>

			<!-- 生成结果 -->
			<block v-else>
				<view v-if="imageError" class="result-error">
					<text class="re-text">{{ $t('ticket.generateFailed') }}</text>
					<text class="re-retry" @click="generate">{{ $t('ticket.retry') }}</text>
				</view>
				<view v-else class="result-card shadow-card" :style="imgLoading ? 'min-height: 420rpx;' : ''">
					<image :key="requestSeq" :src="ticketUrl" mode="widthFix"
						style="width: 100%; display: block;" @load="onImgLoad" @error="onImgError"
						@click="previewImage"></image>
					<view v-if="imgLoading" class="result-loading">
						<view class="loading-spinner"></view>
						<text class="ux-text-small ux-color-grey2" style="margin-top: 16rpx;">{{ $t('ticket.generating') }}</text>
					</view>
				</view>
				<view class="action-row">
					<button class="action-btn" hover-class="ux-tap" @click="saveImage">{{ $t('ticket.saveImage') }}</button>
					<button class="action-btn action-btn-solid" hover-class="ux-tap" @click="generate">{{ $t('ticket.regenerate') }}</button>
				</view>
			</block>
		</view>

		<!-- 表单区域 -->
		<view class="ux-pl ux-pr form-area">
			<view class="form-card shadow-card">
				<!-- 区间与车次 -->
				<view class="form-group">
					<view class="group-title">
						<view class="group-bar"></view>
						<text class="group-text">{{ $t('ticket.segmentAndTrain') }}</text>
					</view>
					<view class="fg-grid">
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.fromZh') }}</text>
							<input class="fg-input" v-model="fromZh" :placeholder="$t('ticket.placeholder.fromZh')" placeholder-class="fg-ph"
								maxlength="20" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.fromEn') }}</text>
							<input class="fg-input" v-model="fromEn" :placeholder="$t('ticket.placeholder.fromEn')" placeholder-class="fg-ph"
								maxlength="30" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.toZh') }}</text>
							<input class="fg-input" v-model="toZh" :placeholder="$t('ticket.placeholder.toZh')" placeholder-class="fg-ph"
								maxlength="20" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.toEn') }}</text>
							<input class="fg-input" v-model="toEn" :placeholder="$t('ticket.placeholder.toEn')" placeholder-class="fg-ph"
								maxlength="30" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.checkGate') }}</text>
							<input class="fg-input" v-model="checkGate" :placeholder="$t('ticket.placeholder.checkGate')" placeholder-class="fg-ph"
								maxlength="10" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.trainNumber') }}</text>
							<input class="fg-input" v-model="train" :placeholder="$t('ticket.placeholder.train')" placeholder-class="fg-ph"
								maxlength="10" @blur="formatTrain" />
						</view>
					</view>
				</view>

				<!-- 席位信息 -->
				<view class="form-group">
					<view class="group-title">
						<view class="group-bar"></view>
						<text class="group-text">{{ $t('ticket.seatInfo') }}</text>
					</view>
					<view class="fg-grid">
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.amountCny') }}</text>
							<input class="fg-input" type="digit" v-model="amount" :placeholder="$t('ticket.placeholder.amount')"
								placeholder-class="fg-ph" maxlength="10" @blur="formatAmount" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.seatClass') }}</text>
							<input class="fg-input" v-model="seatClass" :placeholder="$t('ticket.placeholder.seatClass')" placeholder-class="fg-ph"
								maxlength="12" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.coach') }}</text>
							<input class="fg-input" v-model="coach" :placeholder="$t('ticket.placeholder.coach')" placeholder-class="fg-ph"
								maxlength="5" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.seat') }}</text>
							<input class="fg-input" v-model="seat" :placeholder="$t('ticket.placeholder.seat')" placeholder-class="fg-ph"
								maxlength="10" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.berth') }}</text>
							<picker :range="berthList" @change="onBerthChange">
								<view class="fg-input fg-picker">
									<text :class="berth ? 'fg-picker-val' : 'fg-ph'">{{ berthLabel }}</text>
									<text class="icon fg-chev">&#xe5c8;</text>
								</view>
							</picker>
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.ticketNumber') }}</text>
							<input class="fg-input" v-model="ticketNo" placeholder=""
								placeholder-class="fg-ph" maxlength="32" />
						</view>
					</view>
				</view>

				<!-- 乘车信息 -->
				<view class="form-group">
					<view class="group-title">
						<view class="group-bar"></view>
						<text class="group-text">{{ $t('ticket.tripInfo') }}</text>
					</view>
					<view class="fg-grid">
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.date') }}</text>
							<picker mode="date" :value="date" @change="onDateChange">
								<view class="fg-input fg-picker">
									<text class="fg-picker-val consolas">{{ date }}</text>
									<text class="icon fg-chev">&#xe5c8;</text>
								</view>
							</picker>
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.departureTime') }}</text>
							<picker mode="time" :value="time" @change="onTimeChange">
								<view class="fg-input fg-picker">
									<text :class="time ? 'fg-picker-val consolas' : 'fg-ph'">{{ time || $t('ticket.selectTime') }}</text>
									<text class="icon fg-chev">&#xe5c8;</text>
								</view>
							</picker>
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.passenger') }}</text>
							<input class="fg-input" v-model="passenger" :placeholder="$t('ticket.placeholder.passenger')" placeholder-class="fg-ph"
								maxlength="30" />
						</view>
						<view class="fg-field">
							<text class="fg-label">{{ $t('ticket.documentId') }}</text>
							<input class="fg-input" type="idcard" v-model="documentId" :placeholder="$t('ticket.placeholder.documentId')"
								placeholder-class="fg-ph" maxlength="25" />
						</view>
					</view>
				</view>
			</view><br>
			<button type="primary" style="background-color:#114598;color:#ffffff;" hover-class="ux-tap"
				@click="generate">{{ $t('ticket.generate') }}</button>

			<text class="disclaimer">{{ $t('ticket.disclaimer') }}</text>
		</view>

		<railgo-loader></railgo-loader>
	</view>
</template>

<script>
	import { showLoader, hideLoader } from "@/scripts/loader.js";
	import RailgoLoader from "@/components/railgo-loader/railgo-loader.vue";
	// #ifdef APP-HARMONY
	import { getCacheDirectory } from '@/uni_modules/harmony-sqlite';
	// #endif

	const TICKET_API = 'https://next.railgo.zenglingkun.cn/api/v2/ticket?ticket=';
	const BERTH_OPTIONS = [
		{ value: '上铺', key: 'ticket.berthUpper' },
		{ value: '中铺', key: 'ticket.berthMiddle' },
		{ value: '下铺', key: 'ticket.berthLower' },
		{ value: '无', key: 'ticket.berthNone' }
	];

	export default {
		components: {
			RailgoLoader
		},
		data() {
			return {
				fromZh: '',
				fromEn: '',
				toZh: '',
				toEn: '',
				checkGate: '',
				train: '',
				amount: '',
				seatClass: '',
				coach: '',
				seat: '',
				berth: '',
				ticketNo: '',
				date: '',
				time: '',
				passenger: '',
				documentId: '',
				ticketUrl: '',
				imgLoading: false,
				imageError: false,
				requestSeq: 0
			};
		},
		computed: {
			berthList() {
				return BERTH_OPTIONS.map(({ key }) => this.$t(key));
			},
			berthLabel() {
				const option = BERTH_OPTIONS.find(({ value }) => value === this.berth);
				return this.$t(option?.key || 'ticket.selectBerth');
			},
			coachSeatText() {
				const c = String(this.coach || '').trim();
				const s = String(this.seat || '').trim();
				if (c && s) return c + ' 车 ' + s + ' 号';
				if (c) return c + ' 车';
				if (s) return s + ' 号';
				return '—';
			},
			berthText() {
				if (!this.berth || this.berth === '无') return '—';
				return this.berthLabel;
			},
			amountText() {
				return this.amount === '' ? '—' : '¥' + this.amount;
			}
		},
		onLoad() {
			const d = new Date();
			const p2 = (n) => (n < 10 ? '0' + n : '' + n);
			this.date = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
		},
		onShow() {
			// #ifdef APP-PLUS
			plus.navigator.setStatusBarBackground('#114598');
			// #endif
		},
		onUnload() {
			hideLoader();
		},
		methods: {
			formatAmount() {
				const v = String(this.amount == null ? '' : this.amount).trim();
				if (v === '') return;
				const n = parseFloat(v);
				if (isNaN(n) || n < 0) {
					this.amount = '';
					return;
				}
				this.amount = n.toFixed(1);
			},
			formatTrain() {
				this.train = String(this.train || '').trim().toUpperCase();
			},
			onBerthChange(e) {
				this.berth = BERTH_OPTIONS[Number(e.detail.value)]?.value || '';
			},
			onDateChange(e) {
				this.date = e.detail.value || '';
			},
			onTimeChange(e) {
				this.time = e.detail.value || '';
			},
			validate() {
				this.formatAmount();
				this.formatTrain();
				const required = [
					['ticket.fromZh', this.fromZh],
					['ticket.fromEn', this.fromEn],
					['ticket.toZh', this.toZh],
					['ticket.toEn', this.toEn],
					['ticket.checkGate', this.checkGate],
					['ticket.trainNumber', this.train],
					['ticket.amountCny', this.amount],
					['ticket.seatClass', this.seatClass],
					['ticket.coach', this.coach],
					['ticket.seat', this.seat],
					['ticket.ticketNumber', this.ticketNo],
					['ticket.date', this.date],
					['ticket.departureTime', this.time],
					['ticket.passenger', this.passenger],
					['ticket.documentId', this.documentId]
				];
				return required.filter(([key, value]) => {
					if (key === 'ticket.amountCny') return Number.isNaN(parseFloat(value));
					return String(value || '').trim() === '';
				}).map(([key]) => key);
			},
			buildPayload() {
				return {
					from: { zh: this.fromZh.trim(), en: this.fromEn.trim() },
					to: { zh: this.toZh.trim(), en: this.toEn.trim() },
					checkGate: this.checkGate.trim(),
					train: this.train.trim(),
					amount: parseFloat(this.amount),
					seatClass: this.seatClass.trim(),
					coach: this.coach.trim(),
					seat: this.seat.trim(),
					berth: this.berth === '无' ? '' : this.berth,
					ticketNo: this.ticketNo.trim(),
					date: this.date,
					time: this.time,
					passenger: this.passenger.trim(),
					documentId: this.documentId.trim()
				};
			},
			generate() {
				if (this.imgLoading) return;
				const missing = this.validate();
				if (missing.length > 0) {
					const field = this.$t(missing[0]);
					const title = missing.length === 1
						? this.$t('ticket.requiredField', { field })
						: this.$t('ticket.requiredFields', { field, count: missing.length });
					uni.showToast({ icon: 'none', title });
					return;
				}

				this.imageError = false;
				this.imgLoading = true;
				this.requestSeq++;
				this.ticketUrl = TICKET_API + encodeURIComponent(JSON.stringify(this.buildPayload()));
				showLoader(this.$t('ticket.generating'));

				this.$nextTick(() => {
					try {
						uni.pageScrollTo({ scrollTop: 0, duration: 260 });
					} catch (e) {}
				});
			},
			onImgLoad() {
				this.imgLoading = false;
				hideLoader();
			},
			onImgError() {
				this.imgLoading = false;
				this.imageError = true;
				hideLoader();
			},
			previewImage() {
				if (!this.ticketUrl || this.imageError || this.imgLoading) return;
				try {
					uni.previewImage({ urls: [this.ticketUrl] });
				} catch (e) {}
			},
			saveImage() {
				showLoader(this.$t('ticket.saving'));
				uni.downloadFile({
					url: this.ticketUrl,
					success: (res) => {
						if (res.statusCode === 200) {
							this.saveImageToAlbum(res.tempFilePath);
						} else {
							hideLoader();
							uni.showToast({ title: this.$t('ticket.downloadFailed'), icon: 'none' });
						}
					},
					fail: (err) => {
						hideLoader();
						console.error('下载纪念票失败:', err);
						uni.showToast({ title: this.$t('ticket.downloadNetworkFailed'), icon: 'none' });
					}
				});
			},
			async saveImageToAlbum(filePath) {
				if (String(uni.getSystemInfoSync().uniPlatform || '').indexOf('web') === 0) {
					hideLoader();
					this.downloadInBrowser(filePath);
					return;
				}
				// #ifdef APP-HARMONY
				let fs;
				try {
					fs = uni.getFileSystemManager();
					const pngPath = `${getCacheDirectory()}/railgo-ticket-${Date.now()}-${Math.random().toString(36).slice(2)}.png`;
					await new Promise((success, fail) => fs.copyFile({ srcPath: filePath, destPath: pngPath, success, fail }));
					filePath = pngPath;
				} catch (e) {
					hideLoader();
					console.error('准备纪念票相册文件失败', e);
					uni.showToast({ title: this.$t('ticket.saveToAlbumFailed'), icon: 'none' });
					return;
				}
				// #endif
				uni.saveImageToPhotosAlbum({
					filePath,
					success: () => {
						uni.showToast({ title: this.$t('ticket.savedToAlbum'), icon: 'none' });
					},
					fail: (e) => {
						console.error('纪念票保存失败', e);
						uni.showToast({ title: this.$t('ticket.saveToAlbumFailed'), icon: 'none' });
					},
					complete: () => {
						hideLoader();
						// #ifdef APP-HARMONY
						fs.unlink({ filePath, fail: e => console.warn('清理纪念票缓存失败', e) });
						// #endif
					}
				});
			},
			downloadInBrowser(href) {
				const link = document.createElement('a');
				link.href = href;
				link.download = this.$t('ticket.downloadName', { train: this.train || 'RailGo' }) + '.png';
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
				uni.showToast({ title: this.$t('ticket.downloadStarted'), icon: 'none' });
			}
		}
	};
</script>

<style scoped>
	.page-container {
		padding-bottom: 80rpx;
	}

	.page-header-area {
		padding-bottom: 24rpx;
	}

	.header-badge {
		display: inline-block;
		font-size: 20rpx;
		font-weight: 600;
		color: #114598;
		background: rgba(17, 69, 152, 0.08);
		padding: 4rpx 14rpx;
		border-radius: 999rpx;
		margin-bottom: 8rpx;
		letter-spacing: 1rpx;
	}

	.page-title {
		display: block;
		font-size: 42rpx;
		font-weight: bold;
		color: #1a202c;
	}

	.page-subtitle {
		display: block;
		font-size: 24rpx;
		color: #718096;
		margin-top: 6rpx;
	}

	.shadow-card {
		box-shadow: 0 10rpx 30rpx -6rpx rgba(17, 69, 152, 0.08), 0 4rpx 12rpx -2rpx rgba(0, 0, 0, 0.03);
	}

	/* 实时模拟票面 */
	.ticket-mock {
		position: relative;
		background: linear-gradient(135deg, #ffffff 0%, #fcfdfd 100%);
		border-radius: 24rpx;
		overflow: hidden;
		border: 1px solid rgba(226, 232, 240, 0.8);
		box-shadow: 0 12rpx 32rpx rgba(17, 69, 152, 0.08);
	}

	.tm-watermark {
		position: absolute;
		right: 30rpx;
		bottom: 90rpx;
		font-size: 110rpx;
		font-weight: 900;
		color: rgba(17, 69, 152, 0.03);
		pointer-events: none;
		letter-spacing: 10rpx;
	}

	.tm-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 40rpx 36rpx 16rpx;
	}

	.tm-station {
		display: flex;
		flex-direction: column;
		max-width: 40%;
	}

	.tm-station-right {
		align-items: flex-end;
	}

	.tm-station-zh {
		font-size: 44rpx;
		font-weight: 800;
		color: #1a202c;
		line-height: 1.2;
	}

	.tm-station-en {
		font-size: 22rpx;
		color: #a0aec0;
		letter-spacing: 1.5rpx;
		margin-top: 6rpx;
	}

	.tm-mid {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.tm-train {
		font-size: 28rpx;
		font-weight: 700;
		color: #114598;
		background: rgba(17, 69, 152, 0.06);
		border-radius: 999rpx;
		padding: 6rpx 24rpx;
	}

	.tm-arrow-wrap {
		display: flex;
		align-items: center;
		margin-top: 12rpx;
	}

	.tm-dot {
		width: 6rpx;
		height: 6rpx;
		border-radius: 50%;
		background: #cbd5e0;
	}

	.tm-line {
		width: 40rpx;
		height: 2rpx;
		background: #cbd5e0;
	}

	.tm-arrow {
		font-size: 24rpx;
		color: #cbd5e0;
		margin-left: 4rpx;
	}

	.tm-grid {
		display: flex;
		flex-wrap: wrap;
		padding: 8rpx 36rpx 28rpx;
	}

	.tm-cell {
		width: 33.33%;
		margin-top: 22rpx;
		display: flex;
		flex-direction: column;
	}

	.tm-label {
		font-size: 20rpx;
		color: #a0aec0;
		margin-bottom: 6rpx;
	}

	.tm-value {
		font-size: 26rpx;
		font-weight: 600;
		color: #2d3748;
	}

	.tm-cut {
		position: relative;
		margin: 0 36rpx;
		border-top: 2rpx dashed #cbd5e0;
	}

	.tm-notch {
		position: absolute;
		top: -19rpx;
		width: 38rpx;
		height: 38rpx;
		border-radius: 50%;
		background: #f4f6f8;
	}

	.tm-notch-left {
		left: -55rpx;
	}

	.tm-notch-right {
		right: -55rpx;
	}

	.tm-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 36rpx 32rpx;
	}

	.tm-passenger {
		display: flex;
		flex-direction: column;
		max-width: 55%;
	}

	.tm-name {
		font-size: 32rpx;
		font-weight: 700;
		color: #1a202c;
	}

	.tm-id {
		font-size: 22rpx;
		color: #a0aec0;
		margin-top: 6rpx;
		letter-spacing: 1rpx;
	}

	.tm-amount {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
	}

	.tm-amount-num {
		font-size: 40rpx;
		font-weight: 800;
		color: #114598;
		line-height: 1.2;
	}

	.tm-no {
		font-size: 20rpx;
		color: #a0aec0;
		margin-top: 6rpx;
	}

	.tm-strip {
		background: linear-gradient(90deg, #114598 0%, #1a5ac8 100%);
		padding: 14rpx 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.tm-strip text {
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.9);
		letter-spacing: 3rpx;
	}

	/* 生成结果 */
	.result-card {
		position: relative;
		background: #ffffff;
		border-radius: 24rpx;
		overflow: hidden;
	}

	.result-loading {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(255, 255, 255, 0.92);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.loading-spinner {
		width: 48rpx;
		height: 48rpx;
		border: 4rpx solid rgba(17, 69, 152, 0.15);
		border-top-color: #114598;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	.result-error {
		background: #ffffff;
		border-radius: 24rpx;
		padding: 70rpx 30rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		border: 1px solid rgba(231, 76, 60, 0.2);
	}

	.re-text {
		font-size: 26rpx;
		color: #e74c3c;
	}

	.re-retry {
		font-size: 26rpx;
		color: #114598;
		text-decoration: underline;
		margin-top: 24rpx;
		font-weight: 500;
	}

	.action-row {
		display: flex;
		gap: 20rpx;
		margin-top: 24rpx;
	}

	.action-btn {
		flex: 1;
		height: 88rpx;
		line-height: 88rpx;
		margin: 0;
		padding: 0;
		font-size: 28rpx;
		font-weight: 600;
		border-radius: 16rpx;
		background: #ffffff;
		color: #114598;
		border: 2rpx solid rgba(17, 69, 152, 0.3);
	}

	.action-btn::after {
		border: none;
	}

	.action-btn-solid {
		background: linear-gradient(135deg, #114598 0%, #1a5ac8 100%);
		color: #ffffff;
		border-color: transparent;
		box-shadow: 0 6rpx 16rpx rgba(17, 69, 152, 0.25);
	}

	/* 表单区域 */
	.form-area {
		margin-top: 36rpx;
	}

	.form-card {
		background: #ffffff;
		border-radius: 24rpx;
		padding: 40rpx 32rpx;
	}

	.form-group+.form-group {
		margin-top: 48rpx;
		padding-top: 36rpx;
		border-top: 1px solid #f1f5f9;
	}

	.group-title {
		display: flex;
		align-items: center;
		margin-bottom: 24rpx;
	}

	.group-bar {
		width: 8rpx;
		height: 32rpx;
		border-radius: 4rpx;
		background: #114598;
		margin-right: 16rpx;
	}

	.group-text {
		font-size: 30rpx;
		font-weight: 700;
		color: #1a202c;
	}

	.fg-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
	}

	.fg-field {
		width: 48%;
		margin-top: 24rpx;
	}

	.fg-label {
		display: block;
		font-size: 22rpx;
		font-weight: 600;
		color: #718096;
		margin-bottom: 10rpx;
		letter-spacing: 0.5rpx;
	}

	.fg-input {
		width: 100%;
		box-sizing: border-box;
		height: 80rpx;
		line-height: 80rpx;
		padding: 0 24rpx;
		background: #f8fafc;
		border: 2rpx solid #e2e8f0;
		border-radius: 14rpx;
		font-size: 26rpx;
		color: #2d3748;
		transition: all 0.2s;
	}

	.fg-input:focus-within {
		background: #ffffff;
		border-color: #114598;
		box-shadow: 0 0 0 4rpx rgba(17, 69, 152, 0.08);
	}

	.fg-ph {
		color: #cbd5e0;
		font-size: 26rpx;
	}

	.fg-picker {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		line-height: normal;
	}

	.fg-picker-val {
		font-size: 26rpx;
		color: #2d3748;
	}

	.fg-chev {
		font-size: 30rpx;
		color: #a0aec0;
	}

	.generate-btn {
		margin-top: 40rpx;
		height: 96rpx;
		line-height: 96rpx;
		background: linear-gradient(135deg, #114598 0%, #1a5ac8 100%);
		color: #ffffff;
		font-size: 32rpx;
		font-weight: 700;
		border-radius: 18rpx;
		box-shadow: 0 10rpx 24rpx rgba(17, 69, 152, 0.25);
	}

	.generate-btn::after {
		border: none;
	}

	.disclaimer {
		display: block;
		text-align: center;
		margin-top: 26rpx;
		font-size: 22rpx;
		color: #a0aec0;
	}
</style>