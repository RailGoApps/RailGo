// @/scripts/sqlite.js

// #ifdef H5
import {uniGet} from "@/scripts/req.js";
// #endif

// #ifdef APP-HARMONY
import { openDatabase, selectSql, executeSql, closeDatabase, getUserDataDirectory } from '@/uni_modules/harmony-sqlite';

const harmonySlotKey = 'offlineHarmonySlot';
let harmonyOperation = Promise.resolve();

export function getHarmonyDataDirectory(slot = uni.getStorageSync(harmonySlotKey)) {
	const dataRoot = uni.env?.USER_DATA_PATH || getUserDataDirectory();
	return `${dataRoot.replace(/\/$/, '')}/railgo-offline-${slot === 'b' ? 'b' : 'a'}`;
}

function runHarmonyOperation(operation) {
	const result = harmonyOperation.then(operation);
	harmonyOperation = result.catch(() => {});
	return result;
}

function openHarmonyDatabase(slot, importPath) {
	return new Promise((resolve, reject) => {
		openDatabase({
			name: `railgo-${slot}.sqlite`,
			...(importPath ? { importPath } : {}),
			requireExisting: true,
			success: resolve,
			fail: () => reject(new Error('打开鸿蒙离线数据库失败'))
		});
	});
}

export function installHarmonyDatabase(prepare) {
	return runHarmonyOperation(async () => {
		const slot = uni.getStorageSync(harmonySlotKey) === 'a' ? 'b' : 'a';
		const directory = getHarmonyDataDirectory(slot);
		await prepare(directory);
		await openHarmonyDatabase(slot, `${directory}/railgo.sqlite`);
		uni.setStorageSync(harmonySlotKey, slot);
	});
}

function parseHarmonyRows(rows) {
	return rows.map(row => {
		for (const key of Object.keys(row)) {
			const value = row[key];
			if (typeof value === 'string' && (value.includes('[') || value.includes('{'))) {
				try { row[key] = JSON.parse(value); } catch (error) {}
			}
		}
		return row;
	});
}
// #endif

export async function loadDB() {
	// #ifdef APP-HARMONY
	return runHarmonyOperation(() => {
		const slot = uni.getStorageSync(harmonySlotKey);
		if (slot !== 'a' && slot !== 'b') throw new Error('尚未下载鸿蒙离线数据库');
		return openHarmonyDatabase(slot);
	});
	// #endif
	// #ifdef APP-PLUS
	await plus.sqlite.openDatabase({
		name: 'railgo',
		path: '_doc/railgo.sqlite',
		fail: () => {
			console.log("Error when loading SQLite database");
		}
	});
	// #endif
}

export async function doQuery(sql, struct) {
	// #ifdef APP-HARMONY
	await loadDB();
	return runHarmonyOperation(() => new Promise((resolve, reject) => {
		selectSql({
			name: 'railgo', sql,
			success: rows => resolve(parseHarmonyRows(rows)),
			fail: () => reject(new Error('鸿蒙 SQLite 查询失败'))
		});
	}));
	// #endif
	// #ifdef APP-PLUS
	if (!plus.sqlite.isOpenDatabase({
			name: 'railgo',
			path: '_doc/railgo.sqlite'
		})) {
		throw new Error("SQLite DB hasn't opened yet");
	}
	return new Promise((resolve, reject) => {
		plus.sqlite.selectSql({
			name: 'railgo',
			sql: sql,
			success: data => {
				let res = [];
				data.forEach((v, i) => {
					for (let k in v) {
						try {
							if (v[k].includes("[") || v[k].includes("{")) {
								v[k] = JSON.parse(v[k]);
							}
						} catch (e) {
							;
						}
					}
					res.push(v);
				});
				resolve(res);
			},
			fail: (e) => {
				console.error("SQL查询失败:", e);
				reject(e);
			}
		})
	});
	// #endif
	// #ifdef H5
	let res = (await uniGet("http://127.0.0.1:5000/query", {
		params: {
			"sql": sql
		}
	})).data;
	res.forEach((v, i) => {
		let item = {};
		for (var x = 0; x < v.length; x++) {
			try {
				if (v[x].includes("[") || v[x].includes("{")) {
					v[x] = JSON.parse(v[x]);
				}
			} catch (e) {
				;
			}
			item[struct[x]] = v[x];
		}
		res[i] = item;
	});
	return res;
	// #endif
}

export async function doExecute(sql) {
	// #ifdef APP-HARMONY
	await loadDB();
	return runHarmonyOperation(() => new Promise((resolve, reject) => {
		executeSql({
			name: 'railgo', sql,
			success: () => resolve(true),
			fail: () => reject(new Error('鸿蒙 SQLite 执行失败'))
		});
	}));
	// #endif
	// #ifdef APP-PLUS
	if (!plus.sqlite.isOpenDatabase({
			name: 'railgo',
			path: '_doc/railgo.sqlite'
		})) {
		throw new Error("SQLite DB hasn't opened yet");
	}
	return new Promise((resolve, reject) => {
		plus.sqlite.executeSql({
			name: 'railgo',
			sql: sql,
			success: () => {
				resolve(true);
			},
			fail: (e) => {
				console.error("SQL执行失败:", e);
				reject(e);
			}
		})
	});
	// #endif
	// #ifdef H5
	console.error("H5端不支持直接执行SQL语句");
	return false;
	// #endif
}

export async function close() {
	// #ifdef APP-HARMONY
	return runHarmonyOperation(() => new Promise((resolve, reject) => {
		closeDatabase({ success: resolve, fail: () => reject(new Error('关闭鸿蒙离线数据库失败')) });
	}));
	// #endif
	// #ifdef APP-PLUS
	await plus.sqlite.closeDatabase({
		name: "railgo"
	});
	// #endif
}