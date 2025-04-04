import { Table, Column, Model, DataType, Default } from 'sequelize-typescript';

@Table({
    tableName: 'usuarios'
})
class Usuario extends Model {
    @Column({
        type: DataType.STRING(100)
    })
    declare nombre: string;

    @Column({
        type: DataType.STRING(150)
    })
    declare email: string;

    @Column({
        type: DataType.STRING(150)
    })
    declare password: string;

    @Default('user')
    @Column({
        type: DataType.STRING(10)
    })
    declare role: string;

    // Nuevo campo para la respuesta de la pregunta de seguridad
    @Column({
        type: DataType.STRING(100)
    })
    declare respuestaSeguridad: string;  // Respuesta de seguridad
}

export default Usuario;
