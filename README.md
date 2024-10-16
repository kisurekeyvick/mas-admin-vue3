# mas-ui
+ 需求
```txt
0. 本功能只有COMET支持   ok
1. 看指标的isFinancial是不是true，只有财务指标才能进行  货币购买力平价换算(PPP)
【如果是财务指标就可以展示 货币购买力平价换算(PPP)，用户可以在“当地货币”和 listPPPMetrics 接口内的PPP中进行选择(目前是人民币和美元)】OK
2. 使用/listPPPMetrics接口 查出所有货币购买力平价参数指标信息(COMET ONLY!)   OK

3.使用listMultiMetricsData接口把根据PPP指标ID和当前指标ID的数据一起查出来。（也可以单独用listMetricsData查PPP指标数据，但查询条件应该要和数据的一致，方便计算）
4. 接下来就像是计算器一样，把PPP和当前指标的数据对应相乘，就完成了换算。
如果用户要切换回当地货币，就是计算之前的结果。
否则按用户选的PPP计算。
```