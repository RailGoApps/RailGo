# harmony-sqlite
### 开发文档
[UTS 语法](https://uniapp.dcloud.net.cn/tutorial/syntax-uts.html)
[UTS API插件](https://uniapp.dcloud.net.cn/plugin/uts-plugin.html)
[UTS 组件插件](https://uniapp.dcloud.net.cn/plugin/uts-component.html)
[Hello UTS](https://gitcode.net/dcloud/hello-uts)


# 鸿蒙sqlite支持
## 效果与plus中的sqlite持平，不支持自定义路径，不支持多个数据库

## 鸿蒙中替换plus sql
```javascript
import {
	openDatabase,
	executeSql,
	selectSql
} from '@/uni_modules/harmony-sqlite'


plus.sqlite = {
	openDatabase,
	executeSql,
	selectSql
}
```
