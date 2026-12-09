// three.js und die benötigten Zusatzmodule; die übrigen Skripte greifen über window darauf zu.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

Object.assign(window, {THREE, GLTFLoader, MeshoptDecoder, RoomEnvironment});
