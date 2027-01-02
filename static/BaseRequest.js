import axios from "axios";
import store from "@/store/index.js"
import Cookies from 'js-cookie'
import Swal from 'sweetalert2'
import RequestError from "@/static/RequestError"

var serverUrl = store().state.serverUrl
var isHandlingAuthError = false
var AUTH_ERROR_CODES = new Set(["0070", "0079", "0080"])
axios.defaults.headers = {
    "Api-Key": "4BiuoxcKJ0iiK0zfXbtXzILlvHCTKrgW"
}
axios.interceptors.request.use(function(config){
    if(config.headers == null)
        config.headers = {}
    var token = Cookies.get("admin-token")
    if(token != null && token != "" && token != "null")
        config.headers["Authorization"] = "Bearer " + token
    else
        delete config.headers["Authorization"]
    return config
})
axios.interceptors.response.use(
    function(response){
        return response
    },
    function(error){
        var data = error != null && error.response != null ? error.response.data : null
        if(data != null && BaseRequest.isAuthErrorCode(data.code)){
            var authError = new RequestError(String(data.code), data.status, data.message)
            BaseRequest.handleAuthError(authError)
            return Promise.reject(authError)
        }
        return Promise.reject(error)
    }
)
class BaseRequest {
    static isAuthErrorCode(code){
        return code != null && AUTH_ERROR_CODES.has(String(code))
    }
    static clearCookies(){
        var allCookies = Cookies.get() || {}
        var cookieNames = new Set(Object.keys(allCookies).concat(["admin-token"]))
        cookieNames.forEach(function(name){
            Cookies.remove(name)
            Cookies.remove(name, { path: "/" })
            Cookies.remove(name, { path: "/drive-pass-crm" })
        })
    }
    static handleAuthError(error){
        error.isAuthError = true
        BaseRequest.clearCookies()
        BaseRequest.clearLocalStorage()
        if(isHandlingAuthError || typeof window === "undefined")
            return
        isHandlingAuthError = true
        if(window.$nuxt && window.$nuxt.$loading && typeof window.$nuxt.$loading.finish === "function"){
            window.$nuxt.$loading.finish()
        }
        var title = error.message || "權限錯誤或登入已失效"
        Swal.fire({
            icon: "error",
            title: title,
            text: "請重新登入",
            confirmButtonText: "返回登入",
            allowOutsideClick: false,
            allowEscapeKey: false
        }).then(function(){
            if(window.$nuxt && window.$nuxt.$router && window.$nuxt.$route){
                if(window.$nuxt.$route.path !== "/"){
                    window.$nuxt.$router.push("/").catch(function(){})
                }
            }else if(window.location){
                window.location.href = "/drive-pass-crm/"
            }
        }).finally(function(){
            isHandlingAuthError = false
        })
    }
    static result(res){
        if(res.data.code != 0){
            var error = new RequestError(res.data.code, res.data.status, res.data.message)
            if(BaseRequest.isAuthErrorCode(res.data.code))
                BaseRequest.handleAuthError(error)
            throw error
        }
        return res.data.data
    }
    static async login(account, password) {
        var res = await axios.post(serverUrl + "/unauth/admin/login", {"account": account, "password": password})
        return BaseRequest.result(res)
    }
    static getLocalStorage(key){
        var cached = localStorage.getItem(key)
        if(cached == null)
            return null
        try{
            var parsed = JSON.parse(cached)
            if(parsed != null && parsed.expiryDate > new Date().getTime())
                return parsed.data
        }catch(e){}
        localStorage.removeItem(key)
        return null
    }
    static setLocalStorage(key, data){
        localStorage.setItem(key, JSON.stringify({
            data: data,
            expiryDate: new Date().getTime() + BaseRequest.ttl
        }))
    }
    static clearLocalStorage(){
        localStorage.clear()
    }
    static async getAreaAll(){
        var cached = BaseRequest.getLocalStorage(BaseRequest.areaAllKey)
        if(cached != null)
            return cached
        var res = await axios.get(serverUrl + "/admin/area", {})
        var data = BaseRequest.result(res)
        BaseRequest.setLocalStorage(BaseRequest.areaAllKey, data)
        return data
    }
    static async getCoachAll(){
        var res = await axios.get(serverUrl + "/admin/coach", {})
        return BaseRequest.result(res)
    }
    static async updateCoach(parameters){
        var res = await axios.put(serverUrl + "/admin/coach", parameters)
        return BaseRequest.result(res)
    }
    static async addCoach(parameters){
        var res = await axios.post(serverUrl + "/admin/coach", parameters)
        return BaseRequest.result(res)
    }
    static async deleteCoach(parameters){
        var res = await axios.delete(serverUrl + "/admin/coach", { data: parameters })
        return BaseRequest.result(res)
    }
    static async getUserAll(){
        var res = await axios.get(serverUrl + "/admin/user", {})
        return BaseRequest.result(res)
    }
    static async updateUser(parameters){
        var res = await axios.put(serverUrl + "/admin/user", parameters)
        return BaseRequest.result(res)
    }
    static async addUser(parameters){
        var res = await axios.post(serverUrl + "/admin/user", parameters)
        return BaseRequest.result(res)
    }
    static async deleteUser(parameters){
        var res = await axios.delete(serverUrl + "/admin/user", { data: parameters })
        return BaseRequest.result(res)
    }
    static async getLicenseAll(){
        var res = await axios.get(serverUrl + "/admin/license", {})
        return BaseRequest.result(res)
    }
    static async updateLicense(parameters){
        var res = await axios.put(serverUrl + "/admin/license", parameters)
        return BaseRequest.result(res)
    }
    static async addLicense(parameters){
        var res = await axios.post(serverUrl + "/admin/license", parameters)
        return BaseRequest.result(res)
    }
    static async getExamAddressAll(){
        var res = await axios.get(serverUrl + "/admin/examAddress", {})
        return BaseRequest.result(res)
    }
    static async updateExamAddress(parameters){
        var res = await axios.put(serverUrl + "/admin/examAddress", parameters)
        return BaseRequest.result(res)
    }
    static async addExamAddress(parameters){
        var res = await axios.post(serverUrl + "/admin/examAddress", parameters)
        return BaseRequest.result(res)
    }
    static async uploadImage(file){
        var formData = new FormData()
        formData.append("file", file)
        var res = await axios.post(serverUrl + "/admin/uploadImage", formData)
        var data = BaseRequest.result(res)
        if(data != null && data.path != null)
            return data.path
        return data
    }
    static async uploadCoachFile(coachID, file){
        var formData = new FormData()
        formData.append("coachID", coachID)
        formData.append("file", file)
        var res = await axios.post(serverUrl + "/admin/upload/coach", formData)
        var data = BaseRequest.result(res)
        if(data != null && data.fileKey != null)
            return data.fileKey
        return data
    }
    static async uploadUserFile(userID, file){
        var formData = new FormData()
        formData.append("userID", userID)
        formData.append("file", file)
        var res = await axios.post(serverUrl + "/admin/upload/user", formData)
        var data = BaseRequest.result(res)
        if(data != null && data.fileKey != null)
            return data.fileKey
        return data
    }
    static async getFileUrl(fileKey){
        var res = await axios.post(serverUrl + "/admin/file", { fileKey: fileKey })
        var data = BaseRequest.result(res)
        if(data != null && data.url != null)
            return data.url
        return ""
    }
    static async getOrderAll(){
        var res = await axios.get(serverUrl + "/admin/order/", {})
        return BaseRequest.result(res)
    }
    static async getOrder(orderID){
        var res = await axios.get(serverUrl + "/admin/order/" + orderID, {})
        return BaseRequest.result(res)
    }
    static async createOrder(order){
        var res = await axios.post(serverUrl + "/admin/order", order)
        return BaseRequest.result(res)
    }
    static async updateOrder(order){
        var res = await axios.put(serverUrl + "/admin/order", order)
        return BaseRequest.result(res)
    }
    static async deleteOrder(ID){
        var res = await axios.delete(serverUrl + "/admin/order", { data: { ID: ID } })
        return BaseRequest.result(res)
    }
}

BaseRequest.areaAllKey = "BaseRequest_areaAll"
BaseRequest.ttl = 24 * 60 * 60 * 1000

export default BaseRequest