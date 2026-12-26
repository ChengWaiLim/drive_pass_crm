<template>
    <div class="image-upload">
        <div class="d-flex align-center justify-space-between mb-2">
            <div class="d-flex align-center">
                <span class="text-subtitle-2 font-weight-medium">{{label}}</span>
                <v-chip
                    v-if="multiple && totalCount > 0"
                    x-small
                    color="blue-grey lighten-4"
                    text-color="blue-grey darken-3"
                    class="ml-2"
                >
                    {{totalCount}} 張
                </v-chip>
                <v-chip
                    v-if="!canUploadImmediately && pendingPreviews.length > 0"
                    x-small
                    color="amber lighten-4"
                    text-color="amber darken-4"
                    class="ml-2"
                >
                    儲存後自動上傳
                </v-chip>
            </div>
            <v-btn
                v-if="multiple && totalCount > 0"
                x-small
                text
                color="primary"
                :disabled="uploading || disabled"
                @click="openPicker"
            >
                <v-icon x-small left>mdi-plus</v-icon>
                新增圖片
            </v-btn>
        </div>

        <input
            ref="fileInput"
            type="file"
            class="d-none"
            :accept="accept"
            :multiple="multiple"
            :disabled="uploading || disabled"
            @change="onInputChange"
        />

        <!-- Multiple mode with items -->
        <div
            v-if="multiple && totalCount > 0"
            class="upload-grid-wrapper"
            :class="{ 'is-dragging': isDragging }"
            @dragenter.prevent="onDragEnter"
            @dragover.prevent="onDragOver"
            @dragleave.prevent="onDragLeave"
            @drop.prevent="onDrop"
        >
            <v-row dense>
                <v-col
                    v-for="(key, index) in fileKeys"
                    :key="'saved-' + key + '-' + index"
                    cols="6"
                    sm="4"
                >
                    <v-card outlined class="preview-card">
                        <div class="preview-stage" @click="openPreview(getDisplayUrl(key), key, 'saved')">
                            <v-img
                                v-if="getDisplayUrl(key)"
                                :src="getDisplayUrl(key)"
                                height="124"
                                contain
                                class="grey lighten-5"
                            ></v-img>
                            <div v-else class="preview-placeholder">
                                <v-progress-circular
                                    v-if="isKeyLoading(key)"
                                    indeterminate
                                    size="24"
                                    color="primary"
                                ></v-progress-circular>
                                <template v-else>
                                    <v-icon color="grey lighten-1" class="mb-1">mdi-image-off-outline</v-icon>
                                    <div class="caption grey--text mb-1">無法載入預覽</div>
                                    <v-btn
                                        x-small
                                        text
                                        color="primary"
                                        @click.stop="retryPreview(key)"
                                    >
                                        重試
                                    </v-btn>
                                </template>
                            </div>
                            <v-chip
                                x-small
                                color="green darken-1"
                                dark
                                class="status-badge"
                            >
                                已上傳
                            </v-chip>
                        </div>
                        <div class="card-footer d-flex align-center justify-space-between px-2 py-1">
                            <span class="caption grey--text text--darken-1 text-truncate pr-1" :title="shortName(key)">
                                {{shortName(key)}}
                            </span>
                            <div class="d-flex flex-shrink-0">
                                <v-tooltip bottom>
                                    <template v-slot:activator="{ on, attrs }">
                                        <v-btn
                                            icon
                                            x-small
                                            v-bind="attrs"
                                            v-on="on"
                                            :disabled="!getDisplayUrl(key)"
                                            @click="openPreview(getDisplayUrl(key), key, 'saved')"
                                        >
                                            <v-icon small>mdi-magnify-plus-outline</v-icon>
                                        </v-btn>
                                    </template>
                                    <span>預覽</span>
                                </v-tooltip>
                                <v-tooltip bottom>
                                    <template v-slot:activator="{ on, attrs }">
                                        <v-btn
                                            icon
                                            x-small
                                            color="red darken-1"
                                            v-bind="attrs"
                                            v-on="on"
                                            :disabled="uploading || disabled"
                                            @click="remove(index)"
                                        >
                                            <v-icon small>mdi-delete-outline</v-icon>
                                        </v-btn>
                                    </template>
                                    <span>移除</span>
                                </v-tooltip>
                            </div>
                        </div>
                    </v-card>
                </v-col>

                <v-col
                    v-for="(preview, index) in pendingPreviews"
                    :key="'pending-' + preview.name + '-' + index"
                    cols="6"
                    sm="4"
                >
                    <v-card outlined class="preview-card preview-card--pending">
                        <div class="preview-stage" @click="openPreview(preview.url, preview.name, 'pending')">
                            <v-img
                                :src="preview.url"
                                height="124"
                                contain
                                class="grey lighten-5"
                            ></v-img>
                            <v-chip
                                x-small
                                color="amber darken-3"
                                dark
                                class="status-badge"
                            >
                                待上傳
                            </v-chip>
                        </div>
                        <div class="card-footer d-flex align-center justify-space-between px-2 py-1">
                            <span class="caption grey--text text--darken-1 text-truncate pr-1" :title="preview.name">
                                {{preview.name}}
                            </span>
                            <div class="d-flex flex-shrink-0">
                                <v-tooltip bottom>
                                    <template v-slot:activator="{ on, attrs }">
                                        <v-btn
                                            icon
                                            x-small
                                            v-bind="attrs"
                                            v-on="on"
                                            @click="openPreview(preview.url, preview.name, 'pending')"
                                        >
                                            <v-icon small>mdi-magnify-plus-outline</v-icon>
                                        </v-btn>
                                    </template>
                                    <span>預覽</span>
                                </v-tooltip>
                                <v-tooltip bottom>
                                    <template v-slot:activator="{ on, attrs }">
                                        <v-btn
                                            icon
                                            x-small
                                            color="red darken-1"
                                            v-bind="attrs"
                                            v-on="on"
                                            :disabled="uploading || disabled"
                                            @click="removePending(index)"
                                        >
                                            <v-icon small>mdi-delete-outline</v-icon>
                                        </v-btn>
                                    </template>
                                    <span>移除</span>
                                </v-tooltip>
                            </div>
                        </div>
                    </v-card>
                </v-col>

                <v-col cols="6" sm="4">
                    <div
                        class="add-tile"
                        :class="{ 'is-disabled': uploading || disabled }"
                        role="button"
                        tabindex="0"
                        @click="openPicker"
                        @keydown.enter.prevent="openPicker"
                        @keydown.space.prevent="openPicker"
                    >
                        <v-progress-circular
                            v-if="uploading"
                            indeterminate
                            size="24"
                            color="primary"
                            class="mb-1"
                        ></v-progress-circular>
                        <v-icon v-else color="primary" class="mb-1">mdi-image-plus</v-icon>
                        <span class="caption primary--text font-weight-medium">
                            {{uploading ? '上傳中...' : '新增圖片'}}
                        </span>
                    </div>
                </v-col>
            </v-row>

            <div v-if="isDragging" class="drag-overlay">
                <v-icon large color="primary" class="mb-1">mdi-cloud-upload-outline</v-icon>
                <div class="body-2 primary--text font-weight-medium">放開即可加入圖片</div>
            </div>
        </div>

        <!-- Single mode with item -->
        <v-card
            v-else-if="!multiple && hasSingleItem"
            outlined
            class="preview-card single-preview-card"
            :class="{ 'is-dragging': isDragging, 'preview-card--pending': singleIsPending }"
            @dragenter.prevent="onDragEnter"
            @dragover.prevent="onDragOver"
            @dragleave.prevent="onDragLeave"
            @drop.prevent="onDrop"
        >
            <div class="preview-stage single-stage" @click="openPreview(singleDisplayUrl, singleTitle, singleIsPending ? 'pending' : 'saved')">
                <v-img
                    v-if="singleDisplayUrl"
                    :src="singleDisplayUrl"
                    height="168"
                    contain
                    class="grey lighten-5"
                ></v-img>
                <div v-else class="preview-placeholder single-placeholder">
                    <v-progress-circular
                        v-if="!singleIsPending && isKeyLoading(singleFileKey)"
                        indeterminate
                        size="28"
                        color="primary"
                    ></v-progress-circular>
                    <template v-else>
                        <v-icon large color="grey lighten-1" class="mb-1">mdi-image-off-outline</v-icon>
                        <div class="caption grey--text mb-1">無法載入圖片預覽</div>
                        <v-btn
                            x-small
                            text
                            color="primary"
                            @click.stop="retryPreview(singleFileKey)"
                        >
                            重新載入
                        </v-btn>
                    </template>
                </div>

                <v-chip
                    x-small
                    :color="singleIsPending ? 'amber darken-3' : 'green darken-1'"
                    dark
                    class="status-badge"
                >
                    {{singleIsPending ? '待上傳' : '已上傳'}}
                </v-chip>

                <div v-if="uploading" class="loading-overlay">
                    <v-progress-circular indeterminate size="30" color="primary" class="mb-2"></v-progress-circular>
                    <div class="caption font-weight-medium primary--text">上傳中...</div>
                </div>

                <div v-if="isDragging" class="drag-overlay">
                    <v-icon large color="primary" class="mb-1">mdi-cloud-upload-outline</v-icon>
                    <div class="body-2 primary--text font-weight-medium">放開即可更換圖片</div>
                </div>
            </div>

            <div class="card-footer d-flex align-center justify-space-between px-3 py-2">
                <span class="caption grey--text text--darken-2 text-truncate pr-2" :title="singleTitle">
                    {{singleTitle}}
                </span>
                <div class="d-flex align-center flex-shrink-0">
                    <v-btn
                        x-small
                        text
                        color="grey darken-2"
                        :disabled="!singleDisplayUrl"
                        @click="openPreview(singleDisplayUrl, singleTitle, singleIsPending ? 'pending' : 'saved')"
                    >
                        <v-icon x-small left>mdi-magnify-plus-outline</v-icon>
                        檢視
                    </v-btn>
                    <v-btn
                        x-small
                        text
                        color="primary"
                        :disabled="uploading || disabled"
                        @click="openPicker"
                    >
                        <v-icon x-small left>mdi-swap-horizontal</v-icon>
                        更換
                    </v-btn>
                    <v-btn
                        x-small
                        text
                        color="red darken-1"
                        :disabled="uploading || disabled"
                        @click="singleIsPending ? removePending(0) : clear()"
                    >
                        <v-icon x-small left>mdi-delete-outline</v-icon>
                        移除
                    </v-btn>
                </div>
            </div>
        </v-card>

        <!-- Empty dropzone -->
        <div
            v-else
            class="dropzone"
            :class="{ 'is-dragging': isDragging, 'is-disabled': uploading || disabled }"
            role="button"
            tabindex="0"
            @click="openPicker"
            @keydown.enter.prevent="openPicker"
            @keydown.space.prevent="openPicker"
            @dragenter.prevent="onDragEnter"
            @dragover.prevent="onDragOver"
            @dragleave.prevent="onDragLeave"
            @drop.prevent="onDrop"
        >
            <template v-if="uploading">
                <v-progress-circular indeterminate size="32" color="primary" class="mb-2"></v-progress-circular>
                <div class="body-2 primary--text font-weight-medium">圖片上傳中，請稍候...</div>
            </template>
            <template v-else>
                <div class="dropzone-icon mb-2">
                    <v-icon color="primary" size="28">
                        {{isDragging ? 'mdi-cloud-upload-outline' : 'mdi-image-plus'}}
                    </v-icon>
                </div>
                <div class="body-2 font-weight-medium grey--text text--darken-3">
                    {{isDragging ? '放開滑鼠以上傳圖片' : '點擊或拖曳圖片至此上傳'}}
                </div>
                <div class="caption grey--text mt-1">
                    {{helperText}}
                </div>
            </template>
        </div>

        <v-alert
            v-if="errorMessage !== ''"
            type="error"
            dense
            text
            dismissible
            class="mt-2 mb-0 text-caption"
            @input="errorMessage = ''"
        >
            {{errorMessage}}
        </v-alert>

        <!-- Full-size preview dialog -->
        <v-dialog v-model="previewDialog" max-width="760">
            <v-card>
                <v-card-title class="subtitle-1 font-weight-medium py-3">
                    <span class="text-truncate pr-2">{{previewTitle}}</span>
                    <v-chip
                        x-small
                        :color="previewStatus === 'pending' ? 'amber darken-3' : 'green darken-1'"
                        dark
                        class="flex-shrink-0"
                    >
                        {{previewStatus === 'pending' ? '待上傳' : '已上傳'}}
                    </v-chip>
                    <v-spacer></v-spacer>
                    <v-btn icon small @click="previewDialog = false">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>
                <v-divider></v-divider>
                <v-card-text class="pa-4 grey lighten-5 d-flex justify-center">
                    <v-img
                        v-if="previewUrl"
                        :src="previewUrl"
                        max-height="65vh"
                        contain
                    ></v-img>
                </v-card-text>
                <v-card-actions class="px-4 py-2">
                    <v-spacer></v-spacer>
                    <v-btn
                        v-if="previewUrl && isExternalUrl(previewUrl)"
                        text
                        small
                        color="primary"
                        :href="previewUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <v-icon small left>mdi-open-in-new</v-icon>
                        新分頁開啟
                    </v-btn>
                    <v-btn text small @click="previewDialog = false">關閉</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>
<script lang="js">
import BaseRequest from "@/static/BaseRequest"
import RequestError from "@/static/RequestError"

export default{
    props: {
        value: {
            required: false,
            default: null
        },
        label: {
            type: String,
            required: false,
            default: ""
        },
        multiple: {
            type: Boolean,
            required: false,
            default: false
        },
        ownerId: {
            type: String,
            required: false,
            default: ""
        },
        uploadFn: {
            type: Function,
            required: false,
            default: null
        },
        pendingFiles: {
            type: Array,
            required: false,
            default: () => []
        },
        accept: {
            type: String,
            required: false,
            default: "image/png, image/jpeg, image/webp"
        },
        maxSizeMb: {
            type: Number,
            required: false,
            default: 5
        },
        disabled: {
            type: Boolean,
            required: false,
            default: false
        },
    },
    computed: {
        fileKeys(){
            if(!Array.isArray(this.value))
                return []
            return this.value.filter(item => typeof item === "string" && item.trim() !== "")
        },
        singleFileKey(){
            return typeof this.value === "string" ? this.value.trim() : ""
        },
        singleIsPending(){
            return this.singleFileKey === "" && this.pendingPreviews.length > 0
        },
        hasSingleItem(){
            return this.singleFileKey !== "" || this.pendingPreviews.length > 0
        },
        singleDisplayUrl(){
            if(this.singleFileKey !== "")
                return this.getDisplayUrl(this.singleFileKey)
            if(this.pendingPreviews.length > 0)
                return this.pendingPreviews[0].url
            return ""
        },
        singleTitle(){
            if(this.singleFileKey !== "")
                return this.shortName(this.singleFileKey)
            if(this.pendingPreviews.length > 0)
                return this.pendingPreviews[0].name
            return ""
        },
        totalCount(){
            return this.fileKeys.length + this.pendingPreviews.length
        },
        canUploadImmediately(){
            return typeof this.uploadFn === "function" && typeof this.ownerId === "string" && this.ownerId.trim() !== ""
        },
        acceptedTypes(){
            return String(this.accept || "")
                .split(",")
                .map(t => t.trim().toLowerCase())
                .filter(Boolean)
        },
        helperText(){
            var types = this.acceptedTypes
                .map(t => t.replace(/^image\//, "").toUpperCase())
                .map(t => (t === "JPEG" ? "JPG" : t))
            var uniqueTypes = Array.from(new Set(types))
            var typeText = uniqueTypes.length > 0 ? "支援 " + uniqueTypes.join("、") : "支援圖片檔案"
            return typeText + "（每張上限 " + this.maxSizeMb + " MB" + (this.multiple ? "，可選多張" : "") + "）"
        },
    },
    watch: {
        value: {
            immediate: true,
            deep: true,
            handler(){
                this.resolvePreviewUrls()
            }
        },
        ownerId(newId){
            this.errorMessage = ""
            if(newId == null || String(newId).trim() === ""){
                this.resolvedUrls = {}
                this.loadingKeys = {}
            }
            this.resolvePreviewUrls()
        },
        pendingFiles: {
            immediate: true,
            handler(files){
                this.syncPendingPreviews(Array.isArray(files) ? files : [])
            }
        }
    },
    beforeDestroy(){
        this.revokeAllPendingPreviews()
    },
    methods: {
        isDirectUrl(key){
            return /^(https?:\/\/|blob:|data:)/i.test(key)
        },
        isExternalUrl(url){
            return /^https?:\/\//i.test(url)
        },
        shortName(key){
            if(typeof key !== "string" || key === "")
                return ""
            var parts = key.split("/")
            var last = parts[parts.length - 1]
            return last !== "" ? last : key
        },
        getDisplayUrl(key){
            if(key == null || key === "")
                return ""
            if(this.isDirectUrl(key))
                return key
            return this.resolvedUrls[key] || ""
        },
        isKeyLoading(key){
            return Boolean(this.loadingKeys[key])
        },
        async resolvePreviewUrls(){
            var keys = this.multiple ? this.fileKeys : (this.singleFileKey !== "" ? [this.singleFileKey] : [])
            for(var i = 0; i < keys.length; i++){
                var key = keys[i]
                if(key == null || key === "" || this.isDirectUrl(key))
                    continue
                if(this.resolvedUrls[key] || this.loadingKeys[key])
                    continue
                this.fetchPreviewUrl(key)
            }
        },
        retryPreview(fileKey){
            if(!fileKey || this.isDirectUrl(fileKey))
                return
            this.errorMessage = ""
            this.$delete(this.resolvedUrls, fileKey)
            this.fetchPreviewUrl(fileKey)
        },
        async fetchPreviewUrl(fileKey){
            this.$set(this.loadingKeys, fileKey, true)
            try{
                var url = await BaseRequest.getFileUrl(fileKey)
                this.$set(this.resolvedUrls, fileKey, url || "")
            }catch(e){
                this.$set(this.resolvedUrls, fileKey, "")
                if(this.errorMessage === "")
                    this.errorMessage = e instanceof RequestError ? e.message : "載入圖片失敗"
            }finally{
                this.$set(this.loadingKeys, fileKey, false)
            }
        },
        revokeAllPendingPreviews(){
            for(var i = 0; i < this.pendingPreviews.length; i++){
                if(this.pendingPreviews[i].url)
                    URL.revokeObjectURL(this.pendingPreviews[i].url)
            }
            this.pendingPreviews = []
        },
        syncPendingPreviews(files){
            var previousMap = new Map()
            for(var i = 0; i < this.pendingPreviews.length; i++){
                previousMap.set(this.pendingPreviews[i].file, this.pendingPreviews[i])
            }
            var nextPreviews = []
            var keptFiles = new Set()
            for(var j = 0; j < files.length; j++){
                var f = files[j]
                if(f == null)
                    continue
                keptFiles.add(f)
                if(previousMap.has(f)){
                    nextPreviews.push(previousMap.get(f))
                }else{
                    nextPreviews.push({
                        file: f,
                        name: f.name || "image",
                        url: URL.createObjectURL(f)
                    })
                }
            }
            for(var k = 0; k < this.pendingPreviews.length; k++){
                if(!keptFiles.has(this.pendingPreviews[k].file) && this.pendingPreviews[k].url)
                    URL.revokeObjectURL(this.pendingPreviews[k].url)
            }
            this.pendingPreviews = nextPreviews
        },
        openPicker(){
            if(this.uploading || this.disabled)
                return
            if(this.$refs.fileInput){
                this.$refs.fileInput.value = ""
                this.$refs.fileInput.click()
            }
        },
        openPreview(url, title, status){
            if(!url)
                return
            this.previewUrl = url
            this.previewTitle = title || this.label || "圖片預覽"
            this.previewStatus = status || "saved"
            this.previewDialog = true
        },
        onDragEnter(){
            if(this.uploading || this.disabled)
                return
            this.dragDepth += 1
            this.isDragging = true
        },
        onDragOver(){
            if(this.uploading || this.disabled)
                return
            this.isDragging = true
        },
        onDragLeave(){
            this.dragDepth = Math.max(0, this.dragDepth - 1)
            if(this.dragDepth === 0)
                this.isDragging = false
        },
        onDrop(event){
            this.dragDepth = 0
            this.isDragging = false
            if(this.uploading || this.disabled)
                return
            var dtFiles = event.dataTransfer && event.dataTransfer.files ? Array.from(event.dataTransfer.files) : []
            if(dtFiles.length === 0)
                return
            this.processFiles(this.multiple ? dtFiles : [dtFiles[0]])
        },
        onInputChange(event){
            var selected = event.target && event.target.files ? Array.from(event.target.files) : []
            if(selected.length === 0)
                return
            this.processFiles(this.multiple ? selected : [selected[0]])
            if(this.$refs.fileInput)
                this.$refs.fileInput.value = ""
        },
        isAcceptedType(file){
            if(this.acceptedTypes.length === 0)
                return true
            var fileType = (file.type || "").toLowerCase()
            var fileName = (file.name || "").toLowerCase()
            return this.acceptedTypes.some(pattern => {
                if(pattern.endsWith("/*"))
                    return fileType.startsWith(pattern.slice(0, -1))
                if(pattern.startsWith("."))
                    return fileName.endsWith(pattern)
                return fileType === pattern
            })
        },
        validateFiles(files){
            var maxBytes = this.maxSizeMb * 1024 * 1024
            var valid = []
            var errors = []
            for(var i = 0; i < files.length; i++){
                var f = files[i]
                if(f == null)
                    continue
                if(!this.isAcceptedType(f)){
                    errors.push((f.name || "檔案") + " 格式不支援")
                    continue
                }
                if(f.size > maxBytes){
                    errors.push((f.name || "檔案") + " 超過 " + this.maxSizeMb + " MB 上限")
                    continue
                }
                valid.push(f)
            }
            return { valid, errors }
        },
        async processFiles(files){
            var result = this.validateFiles(files)
            this.errorMessage = result.errors.join("；")
            if(result.valid.length === 0)
                return

            if(!this.canUploadImmediately){
                if(this.multiple){
                    this.$emit("update:pendingFiles", this.pendingFiles.concat(result.valid))
                }else{
                    this.$emit("input", null)
                    this.$emit("update:pendingFiles", [result.valid[0]])
                }
                return
            }

            this.uploading = true
            this.$emit("uploading", true)
            try{
                var uploaded = []
                for(var i = 0; i < result.valid.length; i++){
                    var fileKey = await this.uploadFn(this.ownerId.trim(), result.valid[i])
                    if(typeof fileKey === "string" && fileKey !== "")
                        uploaded.push(fileKey)
                }
                if(this.multiple){
                    this.$emit("input", this.fileKeys.concat(uploaded))
                }else if(uploaded.length > 0){
                    this.$emit("input", uploaded[0])
                }
            }catch(e){
                this.errorMessage = e instanceof RequestError ? e.message : "上傳失敗，請稍後再試"
            }finally{
                this.uploading = false
                this.$emit("uploading", false)
            }
        },
        remove(index){
            var next = this.fileKeys.slice()
            next.splice(index, 1)
            this.$emit("input", next)
        },
        removePending(index){
            var next = this.pendingFiles.slice()
            next.splice(index, 1)
            this.$emit("update:pendingFiles", next)
        },
        clear(){
            this.$emit("input", null)
        },
    },
    data(){
        return {
            uploading: false,
            errorMessage: "",
            resolvedUrls: {},
            loadingKeys: {},
            pendingPreviews: [],
            isDragging: false,
            dragDepth: 0,
            previewDialog: false,
            previewUrl: "",
            previewTitle: "",
            previewStatus: "saved",
        }
    }
}
</script>
<style lang="sass" scoped>
.dropzone
    border: 1.5px dashed #b0bec5
    border-radius: 8px
    background-color: #fafbfc
    min-height: 152px
    padding: 20px 16px
    display: flex
    flex-direction: column
    align-items: center
    justify-content: center
    text-align: center
    cursor: pointer
    transition: border-color 0.18s ease, background-color 0.18s ease
    outline: none
    &:hover, &:focus-visible
        border-color: #1976d2
        background-color: #f0f6fc
    &.is-dragging
        border-color: #1976d2
        background-color: #e3f2fd
    &.is-disabled
        opacity: 0.6
        cursor: not-allowed

.dropzone-icon
    width: 48px
    height: 48px
    border-radius: 50%
    background-color: #e3f2fd
    display: flex
    align-items: center
    justify-content: center

.upload-grid-wrapper
    position: relative
    border-radius: 8px
    &.is-dragging
        outline: 2px dashed #1976d2
        outline-offset: 4px

.preview-card
    position: relative
    border-radius: 8px !important
    overflow: hidden
    transition: border-color 0.18s ease, box-shadow 0.18s ease
    &:hover
        border-color: #90caf9
        box-shadow: 0 2px 8px rgba(25, 118, 210, 0.12)
    &.preview-card--pending
        border-style: dashed
        border-color: #ffb300
    &.is-dragging
        border: 2px dashed #1976d2

.preview-stage
    position: relative
    cursor: pointer
    background-color: #fafafa

.preview-placeholder
    height: 124px
    display: flex
    flex-direction: column
    align-items: center
    justify-content: center
    background-color: #f5f5f5
    padding: 8px
    text-align: center
    &.single-placeholder
        height: 168px

.status-badge
    position: absolute
    top: 8px
    left: 8px
    z-index: 1
    pointer-events: none

.card-footer
    border-top: 1px solid #eceff1
    background-color: #fff
    min-height: 32px

.add-tile
    height: 100%
    min-height: 156px
    border: 1.5px dashed #b0bec5
    border-radius: 8px
    background-color: #fafbfc
    display: flex
    flex-direction: column
    align-items: center
    justify-content: center
    cursor: pointer
    transition: border-color 0.18s ease, background-color 0.18s ease
    outline: none
    &:hover, &:focus-visible
        border-color: #1976d2
        background-color: #f0f6fc
    &.is-disabled
        opacity: 0.6
        cursor: not-allowed

.loading-overlay, .drag-overlay
    position: absolute
    inset: 0
    z-index: 2
    display: flex
    flex-direction: column
    align-items: center
    justify-content: center
    background-color: rgba(255, 255, 255, 0.88)

.drag-overlay
    border: 2px dashed #1976d2
    border-radius: 8px
    background-color: rgba(227, 242, 253, 0.88)
    pointer-events: none
</style>
