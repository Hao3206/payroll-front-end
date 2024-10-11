<template>
  <div class="list-wrap">
    <a-typography-title class="block-title" :heading="6">
      Rule Setting
    </a-typography-title>
    <a-select
      v-model="selectedIndustry"
      placeholder="Select Industry"
      @change="handleIndustryChange"
      style="width: 200px; margin-bottom: 20px"
    >
      <a-option
        v-for="industry in industries"
        :key="industry.id"
        :value="industry.id"
      >
        {{ industry.industry_name }}
      </a-option>
    </a-select>
    <a-row class="list-row" :gutter="24">
      <a-col
        :xs="12"
        :sm="12"
        :md="12"
        :lg="6"
        :xl="6"
        :xxl="6"
        class="list-col"
        style="min-height: 200px"
      >
        <div class="card-wrap empty-wrap" @click="handleAddClick">
          <a-card :bordered="true" hoverable>
            <a-result :status="null" :title="'Click to Add New Rule'">
              <template #icon>
                <icon-plus style="font-size: 30px" />
              </template>
            </a-result>
          </a-card>
        </div>
      </a-col>

      <a-col
        v-for="item in filteredRules"
        :key="item.id"
        :xs="12"
        :sm="12"
        :md="12"
        :lg="6"
        :xl="6"
        :xxl="6"
        class="list-col"
        style="min-height: 200px"
      >
        <CardWrap
          :loading="loading"
          :title="item.name"
          :description="item.category"
          :expiresText="item.priority"
          :default-value="selectedRules.includes(item.id)"
          :tag-text="$t('cardList.preset.tag')"
          @cardClick="handleCardClick(item)"
          @switchClick="handleSwitchClick(item)"
        >
          <template #skeleton>
            <a-skeleton :animation="true">
              <a-skeleton-line :widths="['100%', '100%']" :rows="2" />
              <a-skeleton-line :widths="['100%']" :rows="1" />
            </a-skeleton>
          </template>
        </CardWrap>
      </a-col>
    </a-row>
    <a-modal
      v-model:visible="isModalVisible"
      title="Rule Details"
      @ok="handleOk"
      @cancel="handleCancel"
      fullscreen
    >
      <div class="rule-details">
        <div v-if="selectedRule.id !== 0">
          <strong>ID:</strong>
          <a-input v-model="selectedRuleId" placeholder="Enter rule ID" />
        </div>
        <div
          ><strong>Name:</strong>
          <a-input v-model="selectedRule.name" placeholder="Enter rule name"
        /></div>
        <div
          ><strong>Comment:</strong>
          <a-input
            v-model="selectedRule.comment"
            placeholder="Enter Your Comment"
        /></div>
        <div
          ><strong>description:</strong>
          <a-textarea
            v-model="selectedRule.description"
            placeholder="Enter Your description"
        /></div>

        <div
          ><strong>Category:</strong>
          <a-input
            v-model="selectedRule.category"
            placeholder="Enter category name"
        /></div>
        <div
          ><strong>Trigger Condition:</strong>
          <a-tooltip content="Default is True, execute rule anyway">
            <a-button shape="round" size="mini">? </a-button>
          </a-tooltip>
          <a-input
            v-model="selectedRule.trigger_condition"
            placeholder="Enter trigger condition"
        /></div>
        <div
          ><strong>Required Columns:</strong>
          <div
            v-for="(column, index) in selectedRule.required_columns"
            :key="index"
            class="required-column"
          >
            <a-input
              v-model="selectedRule.required_columns[index]"
              placeholder="Enter required column"
            />
            <a-button type="text" @click="removeRequiredColumn(index)">
              <icon-delete />
            </a-button>
          </div>

          <a-button @click="addRequiredColumn">Add Column</a-button>
        </div>
        <div>
          <!-- <div v-if="parsedParameters && Object.keys(parsedParameters).length > 0">
    <strong>Parameters:</strong>
    <div v-for="(value, key, index) in parsedParameters" :key="index" class="parameter-item">
      <span>{{ key }}</span>
      <a-input v-model="parsedParameters[key]" :placeholder="'Enter value for ' + key" />
    </div>
  </div>
 -->
          <!-- <a-button @click="addParameter">Add Parameter</a-button> -->
        </div>
        <!-- <strong>Parameters:</strong>
      <div v-for="(value, key, index) in selectedRule.parameters" :key="index" class="parameter-item">
        <a-input v-model="selectedRule.parameters[key]" placeholder="Enter value" />
        <a-input v-model="keys[index]" placeholder="Enter key" @blur="updateKey(index, key)" />
        <a-button type="text" @click="removeParameter(key)" icon="icon-delete" />
      </div>
      <a-button @click="addParameter">Add Parameter</a-button>
    </div> -->

        <div
          ><strong>Priority:</strong>
          <a-input v-model="selectedRule.priority" placeholder="Enter priority"
        /></div>
        <!-- <div><strong>Output Column:</strong> <a-input v-model="selectedRule.output_column" placeholder="Enter output column" /></div> -->

        <div
          ><strong>Output Columns:</strong>
          <div
            v-for="(column, index) in selectedRule.output_column"
            :key="index"
            class="required-column"
          >
            <a-input
              v-model="selectedRule.output_column[index]"
              placeholder="Enter output column "
            />
            <a-button type="text" @click="removeOutputColumn(index)">
              <icon-delete />
            </a-button>
          </div>
          <a-button @click="addOutputColumn">Add Column</a-button>
        </div>

        <!-- 法规 -->
        <div><strong>Regulation Content:</strong></div>
        <a-select
          v-model="selectedRule.regulation_content"
          placeholder="Select Regulation"
          style="width: 100%; margin-bottom: 16px"
        >
          <a-option
            v-for="regulation in regulations"
            :key="regulation.id"
            :value="regulation.content"
          >
            {{ regulation.content }}
          </a-option>
        </a-select>
        <!-- <a-textarea
          v-model="selectedRule.regulation_content"
          placeholder="Regulation Content will be populated automatically"
          rows="4"
          readonly
        /> -->


        <div>
          <strong>Logic:</strong>
          <a-textarea
            v-model="selectedRule.logic"
            :rows="30"
            style="height: 800px"
          />
        </div>
        <div
          ><strong>Enabled:</strong>
          <a-switch v-model:value="selectedRule.enabled"
        /></div>
      </div>
      <div class="modal-footer">
        <a-space>
          <a-button
            type="primary"
            danger
            @click="handleDelete(selectedRule.id)"
            v-if="selectedRule.id !== 0"
          >
            Delete
          </a-button>
        </a-space>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
  import axios from 'axios';

  import { ref, defineEmits, computed, onMounted } from 'vue';
  import { queryRulesPresetListNew, RuleRecord } from '@/api/list';
  import useRequest from '@/hooks/request';
  import CardWrap from './card-wrap.vue';
  import baseUrl from '../../../config';

  const emits = defineEmits(['update:selectedRules']);
  const selectedRules = ref<number[]>([]);
  const defaultValue: RuleRecord[] = new Array(6).fill({});
  const { loading, response: renderData } = useRequest<RuleRecord[]>(
    queryRulesPresetListNew,
    defaultValue
  );
  // 存储法规列表
  const regulations = ref<any[]>([]);

  // 存储选择的法规ID
  const selectedRegulationId = ref<number | string>('');
  // 获取法规列表
  async function fetchRegulations() {
    try {
      const response = await axios.get(`${baseUrl}/api/regulations/`);
      if (response.status === 200) {
        console.log('Regulations data:', response.data);  // 添加这个 log
        regulations.value = response.data;
      } else {
        console.error('Failed to fetch regulations');
      }
    } catch (error) {
      console.error('Error fetching regulations:', error);
    }
  }
  
  const isModalVisible = ref(false);
  const selectedRule = ref<RuleRecord>({
    id: 0,
    name: '',
    category: '',
    comment: '',
    description: '',
    trigger_condition: '',
    required_columns: [] as string[],
    parameters: '',
    priority: '',
    output_column: [] as string[],
    logic: '',
    enabled: false,
    regulation_content: '', // 新增字段
  });
  // 处理法规改变时的逻辑
  function handleRegulationChange(value: string | number) {
      selectedRegulationId.value = value;
      const selectedRegulation = regulations.value.find((reg) => reg.id === value);

      if (selectedRegulation) {
        // 自动填充法规内容
        selectedRule.value.regulation_content = selectedRegulation.content;
      } else {
        selectedRule.value.regulation_content = '';
      }
    }
  const selectedRuleId = computed({
    get: () => selectedRule.value.id.toString(),
    set: (value) => {
      selectedRule.value.id = Number(value);
    },
  });

  const parsedParameters = computed(() => {
    try {
      // 将字符串转换为有效的 JSON 字符串
      const jsonString = selectedRule.value.parameters
        .replace(/(\w+):/g, '"$1":')
        .replace(/'/g, '"');
      return JSON.parse(jsonString);
    } catch (error) {
      console.error('Failed to parse parameters:', error);
      return {};
    }
  });

  const industryRules = ref<number[]>([]);
  // const industries = ref<any[]>([]);

  const selectedIndustry = ref<string | number>('all');
  const industries = ref<any[]>([
    { id: 'all', industry_name: 'All Industries', rule_ids: '' }, // Default option
  ]);

  async function fetchIndustries() {
    try {
      const response = await axios.get(
        `${baseUrl}/api/industry?page=1&per_page=10`
      );
      if (response.status === 200) {
        // Maintain the default option and append new industries
        industries.value = [
          { id: 'all', industry_name: 'All Industries', rule_ids: '' },
          ...response.data.results,
        ];
      } else {
        alert(`Failed to fetch industries:`);
      }
    } catch (error) {
      console.error('Error fetching industries:', error);
      alert('Error while fetching industries.');
    }
  }

  async function handleIndustryChange(value: string | number) {
    console.log('handleIndustryChange');
    selectedIndustry.value = value;
    const selected = industries.value.find((industry) => industry.id === value);
    if (selected) {
      industryRules.value = selected.rule_ids.split(',').map(Number);
    } else {
      industryRules.value = [];
    }
  }

  async function fetchRules() {
    const response = await axios.get(`${baseUrl}/api/rules`);
    if (response.status === 200) {
      const sortedData = response.data.data.sort(
        (a, b) => a.priority - b.priority
      );
      console.log(sortedData);
      renderData.value = sortedData;
    } else {
      console.error(`Failed to fetch rules:`);
    }
  }
  async function fetchRules2() {
    const response = await axios.get(`${baseUrl}/api/rules`);
    if (response.status === 200) {
      const sortedData = response.data.sort(
        (a, b) => a.priority - b.priority
      );
      console.log(sortedData);
      renderData.value = sortedData;
    } else {
      console.error(`Failed to fetch rules:`);
    }
  }

  onMounted(async () => {
    await fetchIndustries();
    await fetchRegulations();
  });

  const layeredRules = computed(() => {
    let rules = [];

    if (selectedIndustry.value === 'all') {
      rules = renderData.value;
    } else {
      const selected = industries.value.find(
        (ind) => ind.id === selectedIndustry.value
      );
      if (selected) {
        const ruleIds = selected.split(',').map(Number);
        rules = renderData.value.filter((rule) => ruleIds.includes(rule.id));
      }
    }

    rules.sort((a, b) => a.priority - b.priority);

    const layers = {};
    rules.forEach((rule) => {
      if (!layers[rule.priority]) {
        layers[rule.priority] = [];
      }
      layers[rule.priority].push(rule);
    });

    return Object.entries(layers).sort((a, b) => Number(a[0]) - Number(b[0]));
  });

  const filteredRules = computed(() => {
    let rules = [];

    if (selectedIndustry.value === 'all') {
      rules = renderData.value;
    } else {
      const selected = industries.value.find(
        (ind) => ind.id === selectedIndustry.value
      );
      if (selected) {
        const ruleIds = selected.rule_ids.split(',').map(Number);
        rules = renderData.value.filter((rule) => ruleIds.includes(rule.id));
      }
    }

    // 在返回之前对规则进行排序
    return rules.sort((a, b) => a.priority - b.priority);
  });

  function handleAddClick() {
    selectedRule.value = {
      id: 0,
      comment: '',
      description: '',
      name: '',
      category: '',
      trigger_condition: '',
      required_columns: [],
      parameters: '',
      priority: '',
      output_column: [],
      logic: '',
      enabled: true,
      regulation_content: '' 
    };
    isModalVisible.value = true;
  }

  function handleCardClick(item: RuleRecord) {
    console.log(item);
    selectedRule.value = { ...item };
    isModalVisible.value = true;
  }

  function handleSwitchClick(item: RuleRecord) {
    const index = selectedRules.value.indexOf(item.id);
    if (index === -1) {
      selectedRules.value.push(item.id);
    } else {
      selectedRules.value.splice(index, 1);
    }
    emits('update:selectedRules', [...selectedRules.value]);
  }

  async function handleOk() {
    const method = selectedRule.value.id ? 'PUT' : 'POST';
    const url = selectedRule.value.id
      ? `${baseUrl}/api/rules/${selectedRule.value.id}`
      : `${baseUrl}/api/rules`;

    const requestOptions = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken':
          'k6K6burb3NNevAJProjcDgMmkNltTvW2dawFNx26X0OK4L9DFlZrcbgxGBTwEE06',
        'accept': 'application/json',
      },
      body: JSON.stringify({
        name: selectedRule.value.name,
        category: selectedRule.value.category,
        comment: selectedRule.value.comment,
        description: selectedRule.value.description,
        trigger_condition: selectedRule.value.trigger_condition,
        required_columns: selectedRule.value.required_columns,
        parameters: selectedRule.value.parameters,
        priority: selectedRule.value.priority,
        output_column: selectedRule.value.output_column,
        logic: selectedRule.value.logic,
        enabled: selectedRule.value.enabled,
        regulation_content: selectedRule.value.regulation_content,
      }),
    };

    try {
      const response = await fetch(url, requestOptions);
      console.log(response);
      if (response.ok) {
        alert('Rule saved successfully.');
        // 更新成功后重新加载数据
        await fetchRules2(); // 重新加载最新的规则列表
        isModalVisible.value = false;
        fetchRules(); // Fetch the updated rules list
      } else {
        alert(`Failed to save rule:`);
        alert(response);
      }
    } catch (error) {
      console.error('API Call Error:', error);
      alert('Error while saving rule.');
    }
  }

  async function handleDelete(id: number) {
    try {
      const response = await axios.delete(
        `${baseUrl}/api/rules/${id}/delete`,
        {
          headers: {
            'accept': 'application/json',
            'X-CSRFToken':
              'k6K6burb3NNevAJProjcDgMmkNltTvW2dawFNx26X0OK4L9DFlZrcbgxGBTwEE06',
          },
        }
      );
      if (response.status === 200) {
        console.log('Delete response:', response.data);
        await fetchRules(); // Fetch the updated rules list after deletion
        isModalVisible.value = false;
      } else {
        alert(`Failed to delete rule: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error while deleting rule.');
    }
  }

  function handleCancel() {
    isModalVisible.value = false;
  }

  function addRequiredColumn() {
    selectedRule.value.required_columns.push('');
  }

  function removeRequiredColumn(index: number) {
    selectedRule.value.required_columns.splice(index, 1);
  }

  function addOutputColumn() {
    selectedRule.value.output_column.push('');
  }

  function removeOutputColumn(index: number) {
    selectedRule.value.output_column.splice(index, 1);
  }

  function addParameter(newKey, newValue) {
    console.log('add');
    const currentParams = JSON.parse(
      selectedRule.value.parameters.replace(/(\w+):/g, '"$1":')
    );
    currentParams[newKey] = newValue;
    console.log(currentParams);
    selectedRule.value.parameters = JSON.stringify(currentParams).replace(
      /"(\w+)":/g,
      '$1:'
    );
  }

  function removeParameter(parameters, keys, key) {
    delete parameters[key]; // 使用delete操作符删除对象属性
    const index = keys.indexOf(key);
    if (index > -1) {
      keys.splice(index, 1); // 从键数组中删除键名
    }
  }

  function updateKey(parameters, keys, index, oldKey) {
    const newKey = keys[index];
    if (
      newKey &&
      newKey !== oldKey &&
      Object.prototype.hasOwnProperty.call(parameters, oldKey)
    ) {
      parameters[newKey] = parameters[oldKey]; // 将旧键值赋给新键
      delete parameters[oldKey]; // 删除旧键
      keys[index] = newKey; // 更新键数组中的键名
    }
  }
</script>

<style scoped lang="less">
  .card-wrap {
    height: 100%;
    transition: all 0.3s;
    border: 2px solid var(--color-neutral-3);
    border-radius: 4px;
    font-size: 30px;
    &:hover {
      transform: translateY(-4px);
    }
  }
  .list-wrap {
    padding: 20px;
  }

  .list-row {
    margin-top: 20px;
  }

  .rule-details a-textarea {
    width: 100%;
    min-height: 500px;
  }

  .list-col {
    cursor: pointer;
  }

  .rule-details {
    line-height: 1.5;
  }

  .rule-details div {
    margin-bottom: 8px;
  }

  .required-column {
    display: flex;
    align-items: center;
  }

  .required-column a-input {
    flex: 1;
  }

  .required-column a-button {
    margin-left: 8px;
  }

  .rule-name {
    font-size: 18px; /* Increased font size for better visibility */
    font-weight: bold;
  }
</style>
