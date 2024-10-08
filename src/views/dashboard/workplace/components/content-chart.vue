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
    <div v-if="showSelectors" style="display: flex; justify-content: space-between; margin-bottom: 20px;">
          <!-- <a-auto-complete
    v-model="selectedEmployee"
    :data="filteredOptions"
    @search="handleSearch"
    @select="handleSelect"
    :style="{ width: '320px' }"
    placeholder="Enter Employee Name"
  /> -->

  <a-select v-model="selectedEmployee" :style="{width: '320px'}" placeholder="Select Employee" @change="handleSelect" >
          <a-option v-for="Employee in employeeOptions" :key="Employee.id">{{ Employee.id}} - {{Employee.name }}</a-option>
        </a-select>

      <a-select v-model="selectedPeriod" :style="{width: '320px'}" placeholder="Select Period">
          <a-option v-for="period in periodOptions" :key="period">{{ period }}</a-option>
        </a-select>
      </div>

    <template #extra>
  <a-link @click="toggleSelectors">{{ $t('workplace.viewMore') }}</a-link>
</template>
      <Chart height="700px" :option="chartOption" />
    </a-card>
  </a-spin>
</template>

<script lang="ts" setup>
  import { ref,watch } from 'vue';
  import { graphic } from 'echarts';
  import useLoading from '@/hooks/loading';
  import { queryContentData, queryEmployeeData, ContentDataRecord} from '@/api/dashboard';
  import useChartOption from '@/hooks/chart-option';
  import { ToolTipFormatterParams } from '@/types/echarts';
  import { AnyObject } from '@/types/global';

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
  

  const { loading, setLoading } = useLoading(true);
  const xAxis = ref<string[]>([]);
  const chartsData = ref<number[]>([]);
  const graphicElements = ref([
    graphicFactory({ left: '2.6%' }),
    graphicFactory({ right: 0 }),
  ]);

  const showSelectors = ref(false);
  

  const employeeOptions = ref([
  { name: "Nate Wang", id: "123", disabled: false },
  { name: "Dusica LAPCEVIC",id: "232" , disabled: false },
  { name: "Hao Chen",id: "2321",  disabled: false },
  { name: "Disabled",id: "2312" , disabled: true }
]);

const taskId = ref('539');


const periodOptions = ref([]);

const formatDate = (date) => {
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
};

// const generatePeriods = () => {
//   const startDate = new Date('2023-01-01');
//   const endDate = new Date('2024-01-01');

//   for (let date = new Date(startDate); date < endDate; date.setDate(date.getDate() + 14)) {
//     const startPeriod = new Date(date);
//     const endPeriod = new Date(date);
//     endPeriod.setDate(endPeriod.getDate() + 13); // 13 days later to make a 14 day period
//     if (endPeriod > endDate) {
//       break;
//     }
//     const periodString = `${formatDate(startPeriod)} - ${formatDate(endPeriod)}`;
//     periodOptions.value.push(periodString);
//   }
// };

// const generatePeriods = () => {
//   for (let i = 1; i <= 30; i += 1) {
//     periodOptions.value.push(i.toString()); // 将数字转换为字符串并添加到数组
//   }
// };



// generatePeriods();

const selectedEmployee = ref("");
const selectedPeriod = ref('')

function fetchData() {
    setLoading(true);
    queryEmployeeData(taskId.value).then(response => {
      employeeOptions.value = response.data.employees.map(employee => ({
        name: employee[0],
        id: employee[1],
        disabled: false
      })
      )
      console.log(response.data.period_list)
      periodOptions.value = response.data.period_list.map(period => 
  period == null ? "N/A" : period.toString()  // 使用条件运算符检查null或undefined
);
      // console.log(selectedEmployee.value, taskId.value, selectedPeriod.value)
        
      queryContentData(selectedEmployee.value, taskId.value, selectedPeriod.value).then(data => {
        // console.log("data",data.data.results)
        xAxis.value = data.data.results.map(el => el.x);
        chartsData.value = data.data.results.map(el => el.y);
        setLoading(false);
      }).catch(error => {
        console.error('Failed to fetch content data:', error);
        setLoading(false);
      });
    }).catch(error => {
      console.error('Failed to fetch employee data:', error);
      setLoading(false);
    });
  }

function handlePeriodChange(){
  console.log("period change",selectedPeriod)
  fetchData()
}

watch(selectedPeriod, (newPeriod, oldPeriod) => {
  if (newPeriod !== oldPeriod) {
    handlePeriodChange();
  }
});


const filteredOptions = ref([]);
function handleSelect()
{
    if (!selectedPeriod.value && periodOptions.value.length > 0 )  {
    [selectedPeriod.value] = periodOptions.value;
}

  fetchData()
  console.log("handleselect")
}

function handleSearch(query) {
  console.log(query);
  if (query) {
    filteredOptions.value = employeeOptions.value
      .filter(option => option.name.toLowerCase().includes(query.toLowerCase()))
      .map(option => ({ value: option.name }));  // 确保每个选项都有 value 属性
  } else {
    filteredOptions.value = [];
  }
}

// function fetchEmployeeOptions(taskId2) {
//   setLoading(true);
//   queryEmployeeData(taskId2)
//     .then(response => {
//       // Use object destructuring
//       const { employees } = response.data;
//       console.log(employees)
//       // Adjusted for property shorthand and formatting
//       employeeOptions.value = employees.map((name) => ({
//         name, // property shorthand
//         disabled: false // default all employees are not disabled
//       }));
//       setLoading(false);
//     })
//     .catch(error => {
//       console.error('Failed to fetch employee data:', error);
//       setLoading(false);
//     });
// }



  function toggleSelectors() {
  showSelectors.value = !showSelectors.value;
  }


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
            return `${value/1000}k`;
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
            <div class="content-panel"><span>amount</span><span class="tooltip-value">${(
              Number(firstElement.value) 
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
          }
        },
      ],
    };
  });
  
  
  
  fetchData();

</script>


<style scoped lang="less"></style>
