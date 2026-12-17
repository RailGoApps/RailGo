<template>
	<view class="ux-bg-grey5 result-page" style="min-height: 100vh;">
		<back-header></back-header>

		<view class="ux-pl ux-pr ux-pt" style="padding-top: 0px;">
			<text class="ux-h2">{{ keyword }}</text>
		</view>

		<!-- 加载中：瀑布流骨架屏 -->
		<view v-if="loading && !loadError" class="ux-pl ux-pr sk-waterfall">
			<view v-for="i in 6" :key="i" class="sk-cell">
				<skeleton w="100%" :h="i % 2 === 0 ? '300rpx' : '380rpx'" radius="12rpx" />
				<skeleton w="70%" h="28rpx" mt="16rpx" />
				<skeleton w="40%" h="22rpx" mt="12rpx" />
			</view>
		</view>

		<!-- 无结果 -->
		<view v-if="!loading && searched && modelList.length === 0 && !loadError" class="ux-text-center ux-padding ux-mt">
			<text class="ux-h6 ux-color-grey2">{{ $t('gallery.noModels') }}</text>
		</view>

		<!-- 错误提示 -->
		<view v-if="loadError" class="ux-pl ux-pr">
			<view class="ux-bg-white ux-border-radius-large ux-padding ux-text-center ux-mt">
				<text class="ux-text-small" style="color: #e74c3c;">{{ $t('gallery.searchFailed') }}</text>
				<view class="ux-mt-small">
					<text class="ux-text-small" style="color: #114598; text-decoration: underline;" @click="doSearch">{{ $t('gallery.retry') }}</text>
				</view>
			</view>
		</view>

		<!-- 结果数 -->
		<view v-if="!loading && searched && !loadError" class="ux-pl ux-pr ux-pb-small">
			<text class="ux-text-small ux-color-grey2">{{ $t('gallery.modelCount', { count: modelList.length }) }}</text>
		</view>

		<!-- 瀑布流结果 -->
		<view v-if="modelList.length > 0 && !loading" class="ux-pl ux-pr model-results">
			<view class="model-columns">
				<view v-for="(column, index) in modelColumns" :key="index" class="model-column"
					:style="{ width: (100 / galleryColumns - 1.5) + '%' }">
					<view v-for="item in column" :key="item.model_code" class="model-card"
						:style="{ animationDelay: item.revealDelay + 'ms' }" @click="onModelClick(item)">
						<image class="model-cover" :src="item.image" mode="widthFix" @error="removeModel(item)" />
						<view class="item">
							<view class="item-title">{{ item.model_name }}</view>
							<view class="item-desc">{{ $t('gallery.photoCount', { count: Number(item.total_photos) }) }}</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { uniGet } from "@/scripts/req";

	const API_BASE = 'https://train.idcmoss.cn/api';

	export default {
		computed: {
			modelColumns() {
				const columns = Array.from({ length: this.galleryColumns }, () => []);
				this.modelList.forEach((item, index) => columns[index % columns.length].push(item));
				return columns;
			}
		},
		data() {
			return {
				keyword: '',
				loading: false,
				searched: false,
				loadError: false,
				modelList: [],
				galleryColumns: 2
			};
		},
		onResize(event) {
			this.updateColumns(event.size.windowWidth);
		},
		onLoad(options) {
			this.updateColumns(uni.getSystemInfoSync().windowWidth);
			if (options.keyword) {
				this.keyword = options.keyword;
			}
		},
		onShow() {
			// #ifdef APP-PLUS
			plus.navigator.setStatusBarBackground('#114598');
			// #endif
			if (this.keyword && !this.searched && !this.loading) {
				this.doSearch();
			}
		},
		methods: {
			updateColumns(width) {
				this.galleryColumns = width >= 1000 ? 4 : width >= 600 ? 3 : 2;
			},
			back() {
				uni.navigateBack();
			},
			async doSearch() {
				const q = this.keyword.trim();
				if (!q) return;

				this.loading = true;
				this.loadError = false;
				this.searched = true;

				try {
					const resp = await uniGet(`${API_BASE}/model_search.php`, {
						params: {
							q: q,
							page: 1,
							per_page: 100
						}
					});

					if (resp && resp.data && resp.data.success && Array.isArray(resp.data.models)) {
						const models = resp.data.models.flatMap(model => {
							const totalPhotos = Number(model.total_photos);
							const cover = Array.isArray(model.reference_photos)
								? model.reference_photos.find(photo => typeof photo?.thumbnail_url === 'string' && photo.thumbnail_url.trim())
								: null;
							if (!(totalPhotos > 0) || !cover) return [];
							return [{
								image: cover.thumbnail_url.trim(),
								model_name: model.model_name || model.model_code,
								model_code: model.model_code,
								model_type: model.model_type,
								manufacturer: model.manufacturer,
								total_photos: totalPhotos,
								description: model.description || '',
								id: model.id
							}];
						});
						const interval = Math.min(100, 1600 / Math.max(1, models.length - 1));
						this.modelList = models.map((item, index) => ({ ...item, revealDelay: index * interval }));
					} else {
						this.modelList = [];
					}
				} catch (e) {
					console.error('车型搜索失败:', e);
					this.loadError = true;
					this.modelList = [];
				} finally {
					this.loading = false;
				}
			},
			removeModel(item) {
				this.modelList = this.modelList.filter(model => model !== item);
			},
			onModelClick(item) {
				// 保存车型信息到 storage，供 gallery 页面读取
				uni.setStorageSync('gallery_model_info', {
					model_code: item.model_code,
					model_name: item.model_name,
					description: item.description,
					manufacturer: item.manufacturer,
					model_type: item.model_type
				});
				uni.navigateTo({
					url: '/pages/gallery/gallery?code=' + encodeURIComponent(item.model_code)
				});
			}
		}
	};
</script>

<style lang="scss">
	/* 骨架屏瀑布流 */
	.sk-waterfall {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: space-between;
		padding-bottom: 40rpx;
	}
	.sk-cell {
		width: 48.5%;
		margin-bottom: 24rpx;
	}

	.model-results {
		padding-bottom: 40rpx;
	}
	.model-columns {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
	}
	.model-card {
		margin-bottom: 20rpx;
		overflow: hidden;
		border-radius: 12rpx;
		background: #fff;
		animation: gallery-card-fade 360ms ease-out both;
	}
	@keyframes gallery-card-fade {
		from { opacity: 0; }
		to { opacity: 1; }
	}
	@media (prefers-reduced-motion: reduce) {
		.model-card { animation: none; }
	}
	.model-cover {
		display: block;
		width: 100%;
	}

	/* 瀑布流单项内容 */
	.item {
		padding: 10rpx 20rpx 20rpx;
		.item-title {
			line-height: 48rpx;
			font-size: 26rpx;
			font-weight: 600;
			color: #222;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		.item-desc {
			font-size: 22rpx;
			color: #888;
		}
	}
</style>
