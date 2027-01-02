<template>
  <div class="pa-6">
    <!-- Page Header -->
    <div class="d-flex flex-wrap align-center justify-space-between mb-5">
      <div class="d-flex align-center mb-2 mb-sm-0">
        <v-avatar size="46" color="blue darken-2" class="mr-3 elevation-1">
          <v-icon color="white">mdi-school</v-icon>
        </v-avatar>
        <div>
          <div class="text-h5 font-weight-bold grey--text text--darken-4">師傅管理</div>
          <div class="caption grey--text text--darken-1">管理師傅資料、教學範圍、價格及牌照文件</div>
        </div>
      </div>
      <div class="d-flex align-center">
        <v-btn outlined color="grey darken-1" class="mr-2" :loading="loading" @click="init">
          <v-icon left small>mdi-refresh</v-icon>
          重新整理
        </v-btn>
        <v-btn depressed color="primary" @click="handleNew">
          <v-icon left small>mdi-plus</v-icon>
          創建師傅
        </v-btn>
      </div>
    </div>

    <!-- Summary Cards -->
    <v-row dense class="mb-4">
      <v-col cols="12" sm="4">
        <v-card outlined class="stat-card pa-4 d-flex align-center">
          <v-avatar size="40" color="blue lighten-5" class="mr-3">
            <v-icon color="primary">mdi-account-group-outline</v-icon>
          </v-avatar>
          <div>
            <div class="caption grey--text">師傅總數</div>
            <div class="text-h6 font-weight-bold">{{ coach.length }}</div>
          </div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="4">
        <v-card outlined class="stat-card pa-4 d-flex align-center">
          <v-avatar size="40" color="green lighten-5" class="mr-3">
            <v-icon color="green darken-1">mdi-check-circle-outline</v-icon>
          </v-avatar>
          <div>
            <div class="caption grey--text">已啟用</div>
            <div class="text-h6 font-weight-bold green--text text--darken-1">{{ enabledCount }}</div>
          </div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="4">
        <v-card outlined class="stat-card pa-4 d-flex align-center">
          <v-avatar size="40" color="grey lighten-3" class="mr-3">
            <v-icon color="grey darken-1">mdi-pause-circle-outline</v-icon>
          </v-avatar>
          <div>
            <div class="caption grey--text">已停用</div>
            <div class="text-h6 font-weight-bold grey--text text--darken-1">{{ disabledCount }}</div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main Table Card -->
    <v-card outlined class="table-card">
      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" sm="6" md="5">
            <v-text-field
              v-model="search"
              placeholder="搜尋師傅名稱、電話、牌照或地區..."
              prepend-inner-icon="mdi-magnify"
              outlined
              dense
              clearable
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="6" sm="3" md="3">
            <v-select
              v-model="statusFilter"
              :items="statusOptions"
              label="狀態"
              outlined
              dense
              hide-details
            ></v-select>
          </v-col>
          <v-col cols="6" sm="3" md="4">
            <v-select
              v-model="areaFilter"
              :items="areaFilterOptions"
              item-text="name_zh"
              item-value="code"
              label="地區"
              outlined
              dense
              clearable
              hide-details
            ></v-select>
          </v-col>
        </v-row>
      </div>

      <v-data-table
        :headers="headers"
        :items="filteredCoaches"
        item-key="ID"
        :search="search"
        :custom-filter="customSearch"
        :loading="loading"
        loading-text="載入師傅資料中..."
        no-data-text="暫無師傅資料"
        no-results-text="找不到符合條件的師傅"
        :footer-props="{ 'items-per-page-options': [10, 20, 50] }"
      >
        <template v-slot:item.coachName="{ item }">
          <div class="d-flex align-center py-2">
            <v-avatar size="34" color="blue lighten-5" class="mr-3 flex-shrink-0">
              <span class="primary--text font-weight-bold caption">{{ getInitial(item.coachName) }}</span>
            </v-avatar>
            <div>
              <div class="font-weight-medium grey--text text--darken-4">{{ item.coachName || '—' }}</div>
              <div class="caption grey--text">{{ item.phone || '—' }}</div>
            </div>
          </div>
        </template>

        <template v-slot:item.price="{ item }">
          <span class="font-weight-bold grey--text text--darken-3">
            ${{ showStripePrice(item.price) }}
          </span>
        </template>

        <template v-slot:item.license="{ item }">
          <div class="d-flex flex-wrap py-1">
            <v-chip
              v-for="code in (Array.isArray(item.license) ? item.license : [])"
              :key="code"
              x-small
              color="indigo lighten-5"
              text-color="indigo darken-2"
              class="mr-1 mb-1"
            >
              {{ licenseToName(code, licenseList) }}
            </v-chip>
          </div>
        </template>

        <template v-slot:item.area="{ item }">
          <div class="d-flex flex-wrap py-1">
            <v-chip
              v-for="code in (Array.isArray(item.area) ? item.area : [])"
              :key="code"
              x-small
              color="blue-grey lighten-5"
              text-color="blue-grey darken-2"
              class="mr-1 mb-1"
            >
              {{ areaToName(code) }}
            </v-chip>
          </div>
        </template>

        <template v-slot:item.language="{ item }">
          <v-chip x-small outlined color="blue-grey darken-1">
            {{ languageCodeToName(item.language) }}
          </v-chip>
        </template>

        <template v-slot:item.documents="{ item }">
          <div class="d-flex align-center">
            <v-chip
              x-small
              :color="item.iconUrl ? 'green lighten-5' : 'grey lighten-4'"
              :text-color="item.iconUrl ? 'green darken-2' : 'grey darken-1'"
              class="mr-1"
            >
              頭像
            </v-chip>
            <v-chip
              x-small
              :color="countLicenseDocs(item) > 0 ? 'green lighten-5' : 'grey lighten-4'"
              :text-color="countLicenseDocs(item) > 0 ? 'green darken-2' : 'grey darken-1'"
            >
              牌照 {{ countLicenseDocs(item) }}
            </v-chip>
          </div>
        </template>

        <template v-slot:item.isEnable="{ item }">
          <v-chip
            small
            :color="item.isEnable ? 'green lighten-5' : 'grey lighten-4'"
            :text-color="item.isEnable ? 'green darken-2' : 'grey darken-1'"
            class="font-weight-medium"
          >
            <v-icon x-small left>{{ item.isEnable ? 'mdi-check-circle' : 'mdi-minus-circle' }}</v-icon>
            {{ item.isEnable ? '已啟用' : '已停用' }}
          </v-chip>
        </template>

        <template v-slot:item.actions="{ item }">
          <div class="d-flex justify-end">
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn icon small color="primary" v-bind="attrs" v-on="on" class="mr-1" @click="handleEdit(item)">
                  <v-icon small>mdi-pencil-outline</v-icon>
                </v-btn>
              </template>
              <span>編輯</span>
            </v-tooltip>
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn icon small color="red darken-1" v-bind="attrs" v-on="on" @click="handleDelete(item)">
                  <v-icon small>mdi-delete-outline</v-icon>
                </v-btn>
              </template>
              <span>刪除</span>
            </v-tooltip>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="editDialogVisible" persistent scrollable max-width="1120">
      <coach-form
        title="修改師傅"
        :item="editedItem"
        :examAddressList="examAddressList"
        :areaList="areaList"
        :licenseList="licenseList"
        :submitting="submitting"
        @close="handleCloseEdit"
        @confirm="handleConfirmEdit"
      />
    </v-dialog>

    <v-dialog v-model="newDialogVisible" persistent scrollable max-width="1120">
      <coach-form
        title="創建師傅"
        :item="newItem"
        isCreateMode
        :examAddressList="examAddressList"
        :areaList="areaList"
        :licenseList="licenseList"
        :submitting="submitting"
        @close="handleCloseNew"
        @confirm="handleConfirmNew"
      />
    </v-dialog>
  </div>
</template>
<script lang="js">
import Swal from "sweetalert2"
import BaseMixin from "@/components/mixins/BaseMixin"
import BaseRequest from "@/static/BaseRequest";
import CoachError from "@/static/CoachError";
import RequestError from "@/static/RequestError";
export default {
  layout: "cmsLayout",
  mixins: [BaseMixin],
  computed: {
    enabledCount() {
      return this.coach.filter(c => Boolean(c.isEnable)).length
    },
    disabledCount() {
      return this.coach.length - this.enabledCount
    },
    areaFilterOptions() {
      return this.areaList
    },
    filteredCoaches() {
      return this.coach.filter(c => {
        if (this.statusFilter === "enabled" && !c.isEnable) return false
        if (this.statusFilter === "disabled" && c.isEnable) return false
        if (this.areaFilter && (!Array.isArray(c.area) || !c.area.includes(this.areaFilter))) return false
        return true
      })
    }
  },
  async mounted() {
    this.$nextTick(async () => {
      this.init()
    })
  },
  methods: {
    async init() {
      this.loading = true
      try {
        this.$nuxt.$loading.start()
        var results = await Promise.all([
          BaseRequest.getCoachAll(),
          BaseRequest.getAreaAll(),
          BaseRequest.getLicenseAll(),
          BaseRequest.getExamAddressAll()
        ])
        this.coach = Array.isArray(results[0].Coach) ? results[0].Coach : []
        this.areaList = Array.isArray(results[1].Area) ? results[1].Area : []
        this.licenseList = Array.isArray(results[2].License) ? results[2].License : []
        this.examAddressList = Array.isArray(results[3].ExamAddress) ? results[3].ExamAddress : []
      } catch (e) {
        if (!(e instanceof RequestError && e.isAuthError)) {
          this.alertCoachError(e)
        }
      } finally {
        this.loading = false
        this.$nuxt.$loading.finish()
      }
    },
    getInitial(name) {
      if (!name || typeof name !== "string") return "師"
      return name.trim().charAt(0) || "師"
    },
    countLicenseDocs(item) {
      return Array.isArray(item.licenseUrl)
        ? item.licenseUrl.filter(k => typeof k === "string" && k !== "").length
        : 0
    },
    handleEdit(item) {
      this.editedItem = Object.assign({}, item, {
        price: this.showStripePrice(item.price),
        license: Array.isArray(item.license) ? item.license.slice() : [],
        area: Array.isArray(item.area) ? item.area.slice() : [],
        examAddress: Array.isArray(item.examAddress) ? item.examAddress.slice() : [],
        licenseUrl: Array.isArray(item.licenseUrl) ? item.licenseUrl.slice() : [],
        intro: item.intro != null && item.intro !== "" ? item.intro : null,
        iconUrl: item.iconUrl != null && item.iconUrl !== "" ? item.iconUrl : null,
        isEnable: Boolean(item.isEnable),
        password: null
      })
      this.editDialogVisible = true
    },
    buildCoachPayload(coach, includeID, includePassword) {
      var intro = typeof coach.intro === "string" && coach.intro !== "" ? coach.intro : null
      var iconUrl = typeof coach.iconUrl === "string" && coach.iconUrl !== "" ? coach.iconUrl : null
      var payload = {
        coachName: coach.coachName != null && String(coach.coachName).trim() !== "" ? String(coach.coachName).trim() : null,
        phone: coach.phone != null && String(coach.phone).trim() !== "" ? String(coach.phone).trim() : null,
        license: Array.isArray(coach.license) ? coach.license.slice() : [],
        area: Array.isArray(coach.area) ? coach.area.slice() : [],
        examAddress: Array.isArray(coach.examAddress) ? coach.examAddress.slice() : [],
        language: coach.language != null && String(coach.language) !== "" ? String(coach.language) : null,
        price: coach.price != null && coach.price !== "" ? Math.round(Number(coach.price) * 100) : null,
        intro: intro,
        iconUrl: iconUrl,
        licenseUrl: Array.isArray(coach.licenseUrl)
          ? coach.licenseUrl.filter(k => typeof k === "string" && k !== "")
          : [],
        isEnable: Boolean(coach.isEnable),
      }
      if (includeID)
        payload.ID = coach.ID
      if (includePassword)
        payload.password = String(coach.password)
      return payload
    },
    handleCloseEdit() {
      this.editDialogVisible = false
      this.editedItem = {}
    },
    async handleConfirmEdit(options) {
      if (this.submitting) return
      try {
        var shouldSetPassword = Boolean(options && options.isSetPassword)
        this.checkCoachValid(this.editedItem, shouldSetPassword)
        var payload = this.buildCoachPayload(this.editedItem, true, shouldSetPassword)
        this.submitting = true
        this.$nuxt.$loading.start()
        await BaseRequest.updateCoach(payload)
        this.editDialogVisible = false
        this.editedItem = {}
        await this.init()
        this.successAlert("更新成功")
      } catch (e) {
        this.alertCoachError(e)
      } finally {
        this.submitting = false
        this.$nuxt.$loading.finish()
      }
    },
    alertCoachError(error) {
      if (error instanceof RequestError) {
        this.alert(error)
        return
      }
      var code = error instanceof Error ? error.message : error
      this.alert(CoachError.text(code))
    },
    checkCoachValid(coach, requirePassword) {
      if (!Array.isArray(coach.licenseUrl))
        coach.licenseUrl = []
      if (coach.coachName == null || String(coach.coachName).trim() === "")
        throw new Error(CoachError.COACH_NAME_INVALID)
      else if (requirePassword && (coach.password == null || String(coach.password).length < 6))
        throw new Error(CoachError.PASSWORD_INVALID)
      else if (coach.phone == null || coach.phone === "" || isNaN(coach.phone) || Number(coach.phone) <= 0)
        throw new Error(CoachError.PHONE_INVALID)
      else if (!Array.isArray(coach.license) || coach.license.length === 0)
        throw new Error(CoachError.LICENSE_INVALID)
      else if (!Array.isArray(coach.area) || coach.area.length === 0)
        throw new Error(CoachError.AREA_INVALID)
      else if (!Array.isArray(coach.examAddress) || coach.examAddress.length === 0)
        throw new Error(CoachError.EXAM_ADDRESS_INVALID)
      else if (coach.language == null || coach.language === "")
        throw new Error(CoachError.LANGUAGE_INVALID)
      else if (coach.price == null || coach.price === "" || isNaN(coach.price) || Number(coach.price) <= 0)
        throw new Error(CoachError.PRICE_INVALID)
    },
    handleNew() {
      this.newItem = this.newEmptyCoach()
      this.newDialogVisible = true
    },
    handleCloseNew() {
      this.newDialogVisible = false
      this.newItem = this.newEmptyCoach()
    },
    async uploadPendingCoachFiles(coachID, currentIconUrl, currentLicenseUrl, pendingFiles) {
      var iconFiles = pendingFiles != null && Array.isArray(pendingFiles.iconFiles) ? pendingFiles.iconFiles : []
      var licenseFiles = pendingFiles != null && Array.isArray(pendingFiles.licenseFiles) ? pendingFiles.licenseFiles : []
      if (iconFiles.length === 0 && licenseFiles.length === 0)
        return false

      var nextIconUrl = typeof currentIconUrl === "string" && currentIconUrl !== "" ? currentIconUrl : null
      var nextLicenseUrl = Array.isArray(currentLicenseUrl) ? currentLicenseUrl.slice() : []

      if (iconFiles.length > 0) {
        var iconFileKey = await BaseRequest.uploadCoachFile(coachID, iconFiles[0])
        if (typeof iconFileKey === "string" && iconFileKey !== "")
          nextIconUrl = iconFileKey
      }
      for (var i = 0; i < licenseFiles.length; i++) {
        var licenseFileKey = await BaseRequest.uploadCoachFile(coachID, licenseFiles[i])
        if (typeof licenseFileKey === "string" && licenseFileKey !== "")
          nextLicenseUrl.push(licenseFileKey)
      }
      await BaseRequest.updateCoach({
        ID: coachID,
        iconUrl: nextIconUrl,
        licenseUrl: nextLicenseUrl
      })
      return true
    },
    async handleConfirmNew(pendingFiles) {
      if (this.submitting) return
      var createdID = null
      try {
        this.checkCoachValid(this.newItem, true)
        var payload = this.buildCoachPayload(this.newItem, false, true)
        this.submitting = true
        this.$nuxt.$loading.start()
        var res = await BaseRequest.addCoach(payload)
        createdID = res != null ? res.ID : null
        if (createdID != null && createdID !== "") {
          await this.uploadPendingCoachFiles(createdID, payload.iconUrl, payload.licenseUrl, pendingFiles)
        }
        this.newDialogVisible = false
        this.newItem = this.newEmptyCoach()
        await this.init()
        this.successAlert("創建成功")
      } catch (e) {
        if (e instanceof RequestError && e.isAuthError)
          return
        if (createdID != null && createdID !== "") {
          this.newDialogVisible = false
          this.newItem = this.newEmptyCoach()
          await this.init()
          var uploadErr = e instanceof RequestError ? e.message : (e instanceof Error ? e.message : "上傳失敗")
          this.alert("師傅已創建，但圖片上傳失敗", uploadErr + "（請於編輯頁面重新上傳圖片）")
        } else {
          this.alertCoachError(e)
        }
      } finally {
        this.submitting = false
        this.$nuxt.$loading.finish()
      }
    },
    async handleDelete(item) {
      var result = await Swal.fire({
        icon: "warning",
        title: "確認刪除師傅？",
        text: item.coachName ? "將刪除「" + item.coachName + "」" : "",
        showCancelButton: true,
        confirmButtonColor: "#E53935",
        confirmButtonText: "刪除",
        cancelButtonText: "取消",
      })
      if (!result.isConfirmed)
        return
      try {
        this.$nuxt.$loading.start()
        await BaseRequest.deleteCoach({ ID: item.ID })
        await this.init()
        this.successAlert("刪除成功")
      } catch (e) {
        this.alertCoachError(e)
      } finally {
        this.$nuxt.$loading.finish()
      }
    }
  },
  data() {
    return {
      loading: false,
      submitting: false,
      editedItem: {},
      newItem: {},
      editDialogVisible: false,
      newDialogVisible: false,
      search: "",
      statusFilter: "all",
      areaFilter: null,
      statusOptions: [
        { text: "全部狀態", value: "all" },
        { text: "已啟用", value: "enabled" },
        { text: "已停用", value: "disabled" },
      ],
      coach: [],
      areaList: [],
      licenseList: [],
      examAddressList: [],
      headers: [
        { text: '師傅', filterable: true, value: 'coachName' },
        { text: '價格', filterable: true, value: 'price' },
        { text: '牌照', filterable: true, value: 'license', sortable: false },
        { text: '地區', filterable: true, value: 'area', sortable: false },
        { text: '語言', filterable: true, value: 'language' },
        { text: '文件', filterable: false, value: 'documents', sortable: false },
        { text: '狀態', filterable: false, value: 'isEnable' },
        { text: '操作', value: 'actions', sortable: false, align: 'end' },
      ]
    }
  }
}
</script>
<style lang="sass" scoped>
.stat-card
  border-radius: 10px !important
  border-color: #E5E9F0 !important
  background: #FFFFFF
.table-card
  border-radius: 12px !important
  border-color: #E5E9F0 !important
  overflow: hidden
  background: #FFFFFF
</style>
