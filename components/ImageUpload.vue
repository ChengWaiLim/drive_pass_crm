<template>
    <div>
        <div class="text-subtitle-2 mb-2">{{label}}</div>
        <v-row v-if="multiple">
            <v-col v-for="(key, index) in fileKeys" :key="'saved-' + index + '-' + key" cols="4">
                <v-img v-if="getDisplayUrl(key)" :src="getDisplayUrl(key)" max-height="120" contain></v-img>
                <div v-else class="d-flex align-center justify-center grey lighten-4" style="height: 120px;">
                    <v-progress-circular v-if="isKeyLoading(key)" indeterminate size="24" color="primary"></v-progress-circular>
                    <span v-else class="caption grey--text">無法載入圖片</span>
                </div>
                <v-btn text small color="red" :disabled="uploading || disabled" @click="remove(index)">移除</v-btn>
            </v-col>
            <v-col v-for="(preview, index) in pendingPreviews" :key="'pending-' + index" cols="4">
                <v-img :src="preview.url" max-height="120" contain></v-img>
                <div class="caption grey--text text-truncate">待上傳：{{preview.name}}</div>
                <v-btn text small color="red" :disabled="uploading || disabled" @click="removePending(index)">移除</v-btn>
            </v-col>
        </v-row>
        <div v-else-if="singleFileKey !== ''" class="mb-2">
            <v-img v-if="getDisplayUrl(singleFileKey)" :src="getDisplayUrl(singleFileKey)" max-height="160" contain></v-img>
            <div v-else class="d-flex align-center justify-center grey lighten-4" style="height: 160px;">
                <v-progress-circular v-if="isKeyLoading(singleFileKey)" indeterminate size="28" color="primary"></v-progress-circular>
                <span v-else class="caption grey--text">無法載入圖片</span>
            </div>
            <v-btn text small color="red" :disabled="uploading || disabled" @click="clear">移除</v-btn>
        </div>
        <div v-else-if="pendingPreviews.length > 0" class="mb-2">
            <v-img :src="pendingPreviews[0].url" max-height="160" contain></v-img>
            <div class="caption grey--text text-truncate">待上傳：{{pendingPreviews[0].name}}</div>
            <v-btn text small color="red" :disabled="uploading || disabled" @click="removePending(0)">移除</v-btn>
        </div>
        <v-file-input
            v-model="file"
            :label="label"
            :accept="accept"
            outlined
            hide-details
            :multiple="multiple"
            :loading="uploading"
            :disabled="uploading || disabled"
            prepend-icon="mdi-camera"
            @change="onFileChange"
        ></v-file-input>
        <div v-if="!canUploadImmediately && pendingPreviews.length > 0" class="grey--text text-caption mt-1">
            儲存後將自動上傳
        </div>
        <div v-if="errorMessage != ''" class="error--text text-caption mt-1">{{errorMessage}}</div>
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
        canUploadImmediately(){
            return typeof this.uploadFn === "function" && typeof this.ownerId === "string" && this.ownerId.trim() !== ""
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
        async onFileChange(file){
            if(file == null || (Array.isArray(file) && file.length == 0))
                return
            var files = (this.multiple ? file : [file]).filter(f => f != null)
            if(files.length === 0)
                return

            this.errorMessage = ""
            if(!this.canUploadImmediately){
                if(this.multiple){
                    this.$emit("update:pendingFiles", this.pendingFiles.concat(files))
                }else{
                    this.$emit("input", "")
                    this.$emit("update:pendingFiles", [files[0]])
                }
                this.file = this.multiple ? [] : null
                return
            }

            this.uploading = true
            this.$emit("uploading", true)
            try{
                var uploaded = []
                for(var i = 0; i < files.length; i++){
                    var fileKey = await this.uploadFn(this.ownerId.trim(), files[i])
                    if(typeof fileKey === "string" && fileKey !== "")
                        uploaded.push(fileKey)
                }
                if(this.multiple){
                    this.$emit("input", this.fileKeys.concat(uploaded))
                }else if(uploaded.length > 0){
                    this.$emit("input", uploaded[0])
                }
            }catch(e){
                this.errorMessage = e instanceof RequestError ? e.message : "上傳失敗"
            }finally{
                this.uploading = false
                this.$emit("uploading", false)
                this.file = this.multiple ? [] : null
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
            this.$emit("input", "")
        },
    },
    data(){
        return {
            file: null,
            uploading: false,
            errorMessage: "",
            resolvedUrls: {},
            loadingKeys: {},
            pendingPreviews: [],
        }
    }
}
</script>
<style lang="sass" scoped>
</style>
