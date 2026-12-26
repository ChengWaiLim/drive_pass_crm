<template>
<v-card elevation="2" class="ma-8">
    <v-list-item three-line>
        <v-list-item-icon tile size="80">
            <v-icon x-large color="blue darken-2">mdi-account</v-icon>
        </v-list-item-icon>
        <v-list-item-content>
            <v-list-item-title class="text-h5 mb-1">會員概覽</v-list-item-title>
        </v-list-item-content>
        <v-btn color="primary" @click="handleNew">創建會員</v-btn>
    </v-list-item>
    <v-data-table :headers="headers" :items="user" item-key="ID" :search="search" :custom-filter="customSearch" dense>
        <template v-slot:top>
            <v-text-field v-model="search" label="Search" class="mx-4"></v-text-field>
        </template>
        <template v-slot:item.actions="{ item }">
            <v-btn fab dark x-small color="cyan" @click="handleEdit(item)">
                <v-icon dark> mdi-pencil </v-icon>
            </v-btn>
            <v-btn fab dark x-small color="red" class="ml-2" @click="handleDelete(item)">
                <v-icon dark> mdi-delete </v-icon>
            </v-btn>
        </template>
    </v-data-table>
    <v-dialog v-model="editDialogVisible" width="80%">
        <user-form title="修改會員" :item="editedItem" @close="handleCloseEdit" @confirm="handleConfirmEdit"/>
    </v-dialog>
    <v-dialog v-model="newDialogVisible" width="80%">
        <user-form title="創建會員" :item="newItem" isCreateMode @close="handleCloseNew" @confirm="handleConfirmNew"/>
    </v-dialog>
</v-card>
</template>
<script lang="js">
import Swal from "sweetalert2"
import BaseMixin from "@/components/mixins/BaseMixin"
import BaseRequest from "@/static/BaseRequest";
import UserError from "@/static/UserError";
import RequestError from "@/static/RequestError";
export default{
    layout: "cmsLayout",
    mixins: [BaseMixin],
    async mounted(){
        this.$nextTick(async () => {
            this.init()
        })
    },
    methods: {
        async init(){
            try{
                this.$nuxt.$loading.start()
                var res = await BaseRequest.getUserAll()
                this.user = Array.isArray(res.User)
                    ? res.User
                    : (Array.isArray(res.Users) ? res.Users : [])
                this.$nuxt.$loading.finish()
            }catch(e){
                this.$nuxt.$loading.finish()
            }
        },
        handleEdit(item){
            this.editDialogVisible = true
            this.editedItem = Object.assign({}, item, {
                email: item.email != null && item.email !== "" ? item.email : null,
                hkid: item.hkid != null && item.hkid !== "" ? item.hkid : null,
                hkidUrl: item.hkidUrl != null && item.hkidUrl !== "" ? item.hkidUrl : null,
                password: null
            })
        },
        buildUserPayload(user, includeID, includePassword){
            var email = typeof user.email === "string" && user.email.trim() !== "" ? user.email.trim() : null
            var hkid = typeof user.hkid === "string" && user.hkid.trim() !== "" ? user.hkid.trim() : null
            var hkidUrl = typeof user.hkidUrl === "string" && user.hkidUrl !== "" ? user.hkidUrl : null
            var payload = {
                username: user.username != null && String(user.username).trim() !== "" ? String(user.username).trim() : null,
                phone: user.phone != null && String(user.phone).trim() !== "" ? String(user.phone).trim() : null,
                email: email,
                hkid: hkid,
                hkidUrl: hkidUrl,
            }
            if(includeID)
                payload.ID = user.ID
            if(includePassword)
                payload.password = String(user.password)
            return payload
        },
        handleCloseEdit(){
            this.editedItem = {}
            this.editDialogVisible = false
        },
        async handleConfirmEdit(options){
            try{
                var shouldSetPassword = Boolean(options && options.isSetPassword)
                this.checkUserValid(this.editedItem, shouldSetPassword)
                var payload = this.buildUserPayload(this.editedItem, true, shouldSetPassword)
                this.editDialogVisible = false
                this.$nuxt.$loading.start()
                await BaseRequest.updateUser(payload)
                await this.init()
                this.successAlert("更新成功")
            }catch(e){
                this.alertUserError(e)
            }finally{
                this.editDialogVisible = false
                await this.init()
                this.$nuxt.$loading.finish()
                this.editedItem = {}
            }
        },
        alertUserError(error){
            if(error instanceof RequestError){
                this.alert(error)
                return
            }
            var code = error instanceof Error ? error.message : error
            this.alert(UserError.text(code))
        },
        checkUserValid(user, requirePassword){
            var email = typeof user.email === "string" ? user.email.trim() : ""
            if(user.username == null || String(user.username).trim() == "")
                throw new Error(UserError.USERNAME_INVALID)
            else if(user.phone == null || user.phone === "" || isNaN(user.phone) || Number(user.phone) <= 0)
                throw new Error(UserError.PHONE_INVALID)
            else if(email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                throw new Error(UserError.EMAIL_INVALID)
            else if(requirePassword && (user.password == null || String(user.password).length < 6))
                throw new Error(UserError.PASSWORD_INVALID)
        },
        handleNew(){
            this.newDialogVisible = true
            this.newItem = this.newEmptyUser()
        },
        handleCloseNew(){
            this.newDialogVisible = false
            this.newItem = this.newEmptyUser()
        },
        async handleConfirmNew(options){
            var createdID = null
            try{
                this.checkUserValid(this.newItem, true)
                var payload = this.buildUserPayload(this.newItem, false, true)
                this.newDialogVisible = false
                this.$nuxt.$loading.start()
                var res = await BaseRequest.addUser(payload)
                createdID = res != null ? res.ID : null
                var hkidFiles = options != null && Array.isArray(options.hkidFiles) ? options.hkidFiles : []
                if(createdID != null && createdID !== "" && hkidFiles.length > 0){
                    var fileKey = await BaseRequest.uploadUserFile(createdID, hkidFiles[0])
                    if(typeof fileKey === "string" && fileKey !== ""){
                        await BaseRequest.updateUser({
                            ID: createdID,
                            hkidUrl: fileKey
                        })
                    }
                }
                await this.init()
                this.successAlert("創建成功")
            }catch(e){
                if(e instanceof RequestError && e.isAuthError)
                    return
                if(createdID != null && createdID !== ""){
                    var uploadErr = e instanceof RequestError ? e.message : (e instanceof Error ? e.message : "上傳失敗")
                    this.alert("會員已創建，但圖片上傳失敗", uploadErr + "（請於編輯頁面重新上傳圖片）")
                }else{
                    this.alertUserError(e)
                }
            }finally{
                this.newDialogVisible = false
                await this.init()
                this.$nuxt.$loading.finish()
                this.newItem = this.newEmptyUser()
            }
        },
        async handleDelete(item){
            var result = await Swal.fire({
                icon: "warning",
                title: "確認刪除？",
                showCancelButton: true,
                confirmButtonText: "刪除",
                cancelButtonText: "取消",
            })
            if(!result.isConfirmed)
                return
            try{
                this.$nuxt.$loading.start()
                await BaseRequest.deleteUser({ ID: item.ID })
                await this.init()
                this.successAlert("刪除成功")
            }catch(e){
                this.alertUserError(e)
            }finally{
                this.$nuxt.$loading.finish()
            }
        },
    },
    data(){
        return {
            editedItem: {},
            newItem: {},
            editDialogVisible: false,
            newDialogVisible: false,
            search: "",
            user: [],
            headers: [
                {
                    text: '會員名稱',
                    filterable: true,
                    value: 'username',
                },
                {
                    text: '電話號碼',
                    filterable: true,
                    value: 'phone',
                },
                {
                    text: '電郵地址',
                    filterable: true,
                    value: 'email',
                },
                {
                    text: '身份證號碼',
                    filterable: true,
                    value: 'hkid',
                },
                { text: '修改', value: 'actions', sortable: false },
            ]
        }
    }
}
</script>
<style lang="sass" scoped>
</style>
