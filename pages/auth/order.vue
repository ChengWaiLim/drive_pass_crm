<template>
  <div class="pa-6">
    <v-card flat class="page-card">
      <v-card-title class="d-flex flex-wrap align-center py-4 px-6">
        <div>
          <div class="text-h6 font-weight-bold">訂單管理</div>
          <div class="caption grey--text">共 {{ filteredOrders.length }} 筆訂單</div>
        </div>
        <v-spacer></v-spacer>
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="搜尋姓名 / 電話 / 考場 / 收據"
          single-line
          hide-details
          outlined
          dense
          class="mr-3 search-input"
        ></v-text-field>
        <v-btn icon class="mr-2" :loading="loading" @click="loadAll">
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
        <v-btn depressed color="primary" @click="openCreate">
          <v-icon left small>mdi-plus</v-icon>
          新增訂單
        </v-btn>
      </v-card-title>
      <v-divider></v-divider>

      <v-data-table
        :headers="headers"
        :items="filteredOrders"
        :loading="loading"
        :items-per-page="15"
        item-key="ID"
        class="elevation-0"
      >
        <template v-slot:item.status="{ item }">
          <v-chip small :color="statusColor(item.status)" text-color="white">
            {{ statusLabel(item.status) }}
          </v-chip>
        </template>
        <template v-slot:item.payment_status="{ item }">
          <v-chip small :color="item.payment_status === '2' ? 'success' : 'warning'" text-color="white">
            {{ item.payment_status === '2' ? '已付款' : '未付款' }}
          </v-chip>
        </template>
        <template v-slot:item.totalPaidToPlatform="{ item }">
          ${{ item.totalPaidToPlatform || 0 }}
        </template>
        <template v-slot:item.actions="{ item }">
          <v-btn icon small color="primary" @click="openEdit(item)">
            <v-icon small>mdi-pencil</v-icon>
          </v-btn>
          <v-btn icon small color="error" @click="confirmDelete(item)">
            <v-icon small>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="820" persistent>
      <order-form
        v-if="dialog"
        :title="editingItem.ID ? '編輯訂單' : '新增訂單'"
        :value="editingItem"
        :license-list="licenseList"
        :area-list="areaList"
        :exam-address-list="examAddressList"
        :submitting="submitting"
        @close="dialog = false"
        @submit="handleSubmit"
      />
    </v-dialog>
  </div>
</template>

<script>
import Swal from "sweetalert2";
import BaseMixin from "@/components/mixins/BaseMixin";
import BaseRequest from "@/static/BaseRequest";
import OrderForm from "@/components/OrderForm.vue";

function emptyOrder() {
  return {
    ID: "",
    user_id: "",
    idempotencyKey: "",
    studentName: "",
    studentPhone: "",
    licenseId: "",
    licenseName: "",
    examAddressId: "",
    examAddressName: "",
    areaId: "",
    areaName: "",
    examTime: "",
    teachingLanguage: "粵語",
    targetCoachId: null,
    assignedCoachId: null,
    assignedCoachName: "",
    assignedCoachPhone: "",
    wearGlasses: false,
    delay4Months: false,
    needExamAgency: false,
    needLicenseAgency: false,
    couponCode: "",
    couponDiscount: 0,
    carRentDeposit: 0,
    platformFee: 0,
    coachRentShare: 0,
    optionalServiceExam: 0,
    optionalServiceLicence: 0,
    agencyServiceFee: 0,
    totalPaidToPlatform: 0,
    status: "12",
    payment_status: "0",
    stripeSessionId: "",
    receiptNo: "",
    paidAt: "",
    changeReason: "",
    cancelledAt: "",
  };
}

export default {
  layout: "cmsLayout",
  components: { OrderForm },
  mixins: [BaseMixin],
  data() {
    return {
      loading: false,
      submitting: false,
      dialog: false,
      search: "",
      orders: [],
      licenseList: [],
      areaList: [],
      examAddressList: [],
      editingItem: emptyOrder(),
      headers: [
        { text: "學員姓名", value: "studentName" },
        { text: "電話", value: "studentPhone" },
        { text: "牌照", value: "licenseName" },
        { text: "考場", value: "examAddressName" },
        { text: "狀態", value: "status" },
        { text: "付款", value: "payment_status" },
        { text: "金額", value: "totalPaidToPlatform" },
        { text: "建立時間", value: "createdDate" },
        { text: "操作", value: "actions", sortable: false, align: "right" },
      ],
    };
  },
  computed: {
    filteredOrders() {
      const q = (this.search || "").trim().toLowerCase();
      if (!q) return this.orders;
      return this.orders.filter((o) =>
        [o.studentName, o.studentPhone, o.examAddressName, o.licenseName, o.receiptNo, o.ID]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      );
    },
  },
  mounted() {
    this.loadAll();
  },
  methods: {
    async loadAll() {
      this.loading = true;
      try {
        const [orderRes, licenseRes, areaRes, examRes] = await Promise.all([
          BaseRequest.getOrderAll(),
          BaseRequest.getLicenseAll(),
          BaseRequest.getAreaAll(),
          BaseRequest.getExamAddressAll(),
        ]);
        this.orders = (orderRes && orderRes.Orders) || [];
        this.licenseList = (licenseRes && licenseRes.License) || [];
        this.areaList = (areaRes && areaRes.Area) || [];
        this.examAddressList = (examRes && examRes.ExamAddress) || [];
      } catch (e) {
        this.alert(e);
      } finally {
        this.loading = false;
      }
    },
    statusLabel(status) {
      const map = {
        "1": "待聯絡學員",
        "2": "師傅已接單",
        "3": "師傅已拒絕",
        "6": "處理中",
        "7": "客服已確認",
        "9": "已取消",
        "12": "新訂單",
        "15": "申請轉師傅",
      };
      return map[String(status)] || String(status || "-");
    },
    statusColor(status) {
      const map = {
        "2": "success",
        "7": "success",
        "9": "grey",
        "3": "error",
        "15": "deep-orange",
        "12": "primary",
      };
      return map[String(status)] || "blue-grey";
    },
    openCreate() {
      this.editingItem = emptyOrder();
      this.dialog = true;
    },
    openEdit(item) {
      this.editingItem = Object.assign(emptyOrder(), item);
      this.dialog = true;
    },
    async handleSubmit(payload) {
      this.submitting = true;
      try {
        if (payload.ID) {
          await BaseRequest.updateOrder(payload);
          this.successAlert("訂單已更新");
        } else {
          await BaseRequest.createOrder(payload);
          this.successAlert("訂單已建立");
        }
        this.dialog = false;
        await this.loadAll();
      } catch (e) {
        this.alert(e);
      } finally {
        this.submitting = false;
      }
    },
    async confirmDelete(item) {
      const result = await Swal.fire({
        icon: "warning",
        title: "確定刪除此訂單？",
        text: `${item.studentName} (${item.studentPhone})`,
        showCancelButton: true,
        confirmButtonText: "刪除",
        cancelButtonText: "取消",
        confirmButtonColor: "#E53935",
      });
      if (!result.isConfirmed) return;
      try {
        await BaseRequest.deleteOrder(item.ID);
        this.successAlert("訂單已刪除");
        await this.loadAll();
      } catch (e) {
        this.alert(e);
      }
    },
  },
};
</script>

<style lang="sass" scoped>
.page-card
  border-radius: 16px
  box-shadow: 0 4px 20px rgba(0, 114, 187, 0.08) !important
.search-input
  max-width: 280px
</style>
