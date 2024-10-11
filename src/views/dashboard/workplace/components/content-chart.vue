<template>
  <a-spin :loading="loading" style="width: 100%">
    <a-card
      class="general-card"
      :header-style="{ paddingBottom: 0 }"
      :body-style="{
        paddingTop: '20px',
      }"
      :title="$t('workplace.contentData')"
    >
      <!-- 添加 Task ID 搜索框 -->
      <div v-if="showSelectors" style="margin-bottom: 20px;">
        <a-input
          v-model="taskIdInput"
          placeholder="Enter Task ID"
           style="width: 320px;"
        />
      </div>
      <!-- 添加员工和时间段的下拉框 -->
      <div
        v-if="showSelectors"
        style="
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
        "
      >
        <a-select
          v-model="selectedEmployee"
          :style="{ width: '320px' }"
          placeholder="Select Employee"
        >
          <a-option v-for="Employee in employeeOptions" :key="Employee.id"
            >{{ Employee.id }} - {{ Employee.name }}</a-option
          >
        </a-select>

        <a-select
          v-model="selectedPeriod"
          :style="{ width: '320px' }"
          placeholder="Select Period"
        >
          <a-option v-for="period in periodOptions" :key="period">{{
            period
          }}</a-option>
        </a-select>
      </div>

      <!-- 添加 查询 和 重置 按钮 -->
      <div v-if="showSelectors" style="margin-bottom: 20px; text-align: right;">
        <a-button type="primary" @click="handleQuery">查询</a-button>
        <a-button style="margin-left: 10px;" @click="handleReset">重置</a-button>
      </div>

      <template #extra>
        <a-link @click="toggleSelectors">{{ $t('workplace.viewMore') }}</a-link>
      </template>

      <!-- 使用 a-row 和 a-col 分成左右两部分 -->
      <a-row :gutter="16">
        <!-- 左侧柱状图 -->
        <a-col :span="12">
          <Chart height="350px" :option="chartOption" />
        </a-col>
        <!-- 右侧饼状图 -->
        <a-col :span="12">
          <Chart height="350px" :option="pieChartOption" />
        </a-col>
      </a-row>
    </a-card>
  </a-spin>
</template>

<script lang="ts" setup>
  import { ref ,watch , provide,onMounted } from 'vue';
  import { graphic } from 'echarts';
  import useLoading from '@/hooks/loading';
  import {
    queryContentData,
    queryEmployeeData,
    ContentDataRecord,
  } from '@/api/dashboard';
  import useChartOption from '@/hooks/chart-option';
  import { ToolTipFormatterParams } from '@/types/echarts';
  import { AnyObject } from '@/types/global';
  import eventBus from '@/eventBus';


  // 在 <script setup> 中定义 props
  const props = defineProps({
    selectedEmployee: String,
    selectedPeriod: String,
    taskId: String
  });
  // 使用 ref 从 props 中获取响应式引用
  const selectedEmployee = ref(props.selectedEmployee);
  const selectedPeriod = ref(props.selectedPeriod);
  const taskId = ref(props.taskId);




  function graphicFactory(side: AnyObject) {
    return {
      type: 'text',
      bottom: '8',
      ...side,
      style: {
        text: '',
        textAlign: 'center',
        fill: '#4E5969',
        fontSize: 12,
      },
    };
  }
  const dataPanelRef = ref(null);
  const emit = defineEmits(['query']);



  const statistics = ref({
    calculatedPay: 0,
    payslipPay: 0,
    periodOverPayments: 0,
    varianceSetoff: 0,
  });
  const { loading, setLoading } = useLoading(true);
  const xAxis = ref<string[]>([]);
  const chartsData = ref<number[]>([]);
  const graphicElements = ref([
    graphicFactory({ left: '2.6%' }),
    graphicFactory({ right: 0 }),
  ]);

  const showSelectors = ref(false);

  const employeeOptions = ref([
    { name: 'Nate Wang', id: '123', disabled: false },
    { name: 'Dusica LAPCEVIC', id: '232', disabled: false },
    { name: 'Hao Chen', id: '2321', disabled: false },
    { name: 'Disabled', id: '2312', disabled: true },
  ]);
  // 新增的输入框值
  const taskIdInput = ref<string>('');
  // const taskId = ref<string>(''); // 初始的 taskId 值
  const periodOptions = ref([]);

  const formatDate = (date) => {
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
  };
  // const selectedEmployee = ref('');
  // const selectedPeriod = ref('');



  // 柱状图配置
  const { chartOption } = useChartOption(() => {
    return {
      grid: {
        left: '2.6%',
        right: '0',
        top: '10',
        bottom: '120',
      },
      xAxis: {
        type: 'category',
        offset: 2,
        data: xAxis.value,
        boundaryGap: true, // 将 boundaryGap 设置为 true 以适应柱状图
        axisLabel: {
          color: '#4E5969',
          rotate: 90, // 将 X 轴标签旋转 90 度以纵向显示
          // formatter(value: number) {
          //   return `${value}`;
          // },
        },
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          show: true,
          interval: (idx: number) => {
            if (idx === 0) return false;
            if (idx === xAxis.value.length - 1) return false;
            return true;
          },
          lineStyle: {
            color: '#E5E8EF',
          },
        },
        axisPointer: {
          show: true,
          lineStyle: {
            color: '#23ADFF',
            width: 2,
          },
        },
      },
      yAxis: {
        type: 'value',
        axisLine: {
          show: false,
        },
        axisLabel: {
          formatter(value: any, idx: number) {
            if (idx === 0) return value;
            return `${value / 1000}k`;
          },
        },
        splitLine: {
          show: true,
          lineStyle: {
            type: 'dashed',
            color: '#E5E8EF',
          },
        },
      },
      tooltip: {
        trigger: 'axis',
        formatter(params) {
          const [firstElement] = params as ToolTipFormatterParams[];
          return `<div>
            <p class="tooltip-title">${firstElement.axisValueLabel}</p>
            <div class="content-panel"><span>amount</span><span class="tooltip-value">${Number(
              firstElement.value
            ).toLocaleString()}</span></div>
          </div>`;
        },
        className: 'echarts-tooltip-diy',
      },
      graphic: {
        elements: graphicElements.value,
      },
      series: [
        {
          data: chartsData.value,
          type: 'bar', // 将类型修改为 'bar' 以显示柱状图
          barWidth: '60%', // 设置柱子的宽度
          itemStyle: {
            color: '#4080FF', // 设置柱子的颜色为淡蓝色

            //   color: new graphic.LinearGradient(0, 0, 1, 0, [
            //     {
            //       offset: 0,
            //       color: 'rgba(30, 231, 255, 1)',
            //     },
            //     {
            //       offset: 0.5,
            //       color: 'rgba(36, 154, 255, 1)',
            //     },
            //     {
            //       offset: 1,
            //       color: 'rgba(111, 66, 251, 1)',
            //     },
            //   ]),
            // },
          },
        },
      ],
    };
  });
  // 饼状图配置
  const pieChartOption = ref({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)',
     },
    legend: {
      top: '5%',
      left: 'center',
    },
    series: [
      {
        name: 'Data',
        type: 'pie',
        radius: '50%',
        data: xAxis.value.map((x, index) => ({
          name: x,
          value: chartsData.value[index],
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  });
  // 查询数据
  function fetchData() {
    setLoading(true);
    const employeeNo = (selectedEmployee.value || '').replace(/\s+/g, '').split('-')[0];
    // eslint-disable-next-line camelcase
    const pseriod_str = (selectedPeriod.value || '').replace(/\s+/g, '');
    queryEmployeeData(taskId.value, employeeNo, pseriod_str)
      .then((response) => {
        employeeOptions.value = response.data.employees.map((employee) => ({
          name: employee[0],
          id: employee[1],
          disabled: false,
        }));
        console.log(response.data.period_list);
        periodOptions.value = response.data.period_list.map(
          (period) => (period == null ? 'N/A' : period.toString()) // 使用条件运算符检查null或undefined
        );
        // console.log(selectedEmployee.value, taskId.value, selectedPeriod.value)

        queryContentData(
          selectedEmployee.value,
          taskId.value,
          selectedPeriod.value
        )
          .then((data) => {
            // console.log("data",data.data.results)
            xAxis.value = data.data.results.map((el) => el.x);
            chartsData.value = data.data.results.map((el) => el.y);

            // 更新饼图数据
            pieChartOption.value.series[0].data = xAxis.value.map((x, index) => ({
              name: x,
              value: chartsData.value[index],
            }));
            setLoading(false);
          })
          .catch((error) => {
            console.error('Failed to fetch content data:', error);
            setLoading(false);
          });
      })
      .catch((error) => {
        console.error('Failed to fetch employee data:', error);
        setLoading(false);
      });
  }
  // 查询按钮点击时触发
  function handleQuery() {
    fetchData(); // 调用自己的查询逻辑
    taskId.value = taskIdInput.value; // 更新 taskId
    // 广播查询事件
    eventBus.emit('execute-query', { employee: selectedEmployee.value, task: taskId.value, period: selectedPeriod.value });
  }
 
  // 重置按钮点击时触发
  function handleReset() {
    taskIdInput.value = '';
    selectedEmployee.value = '';
    selectedPeriod.value = '';
    periodOptions.value = [];
  }
  // 当 Task ID 变化时触发
  function handleTaskIdChange() {
    taskId.value = taskIdInput.value;
    console.log('id变化时触发',taskIdInput.value)
    fetchData();
  }
  function handlePeriodChange() {
    console.log('period change', selectedPeriod);
    fetchData();
  }

  // watch(selectedPeriod, (newPeriod, oldPeriod) => {
  //   if (newPeriod !== oldPeriod) {
  //     handlePeriodChange();
  //   }
  // });

  const filteredOptions = ref([]);
  function handleSelect() {
    if (!selectedPeriod.value && periodOptions.value.length > 0) {
      [selectedPeriod.value] = periodOptions.value;
    }

    fetchData();
  }

  function handleSearch(query) {
    console.log(query);
    if (query) {
      filteredOptions.value = employeeOptions.value
        .filter((option) =>
          option.name.toLowerCase().includes(query.toLowerCase())
        )
        .map((option) => ({ value: option.name })); // 确保每个选项都有 value 属性
    } else {
      filteredOptions.value = [];
    }
  }
  function toggleSelectors() {
    showSelectors.value = !showSelectors.value;
  }

  fetchData();
</script>

<style scoped lang="less"></style>
